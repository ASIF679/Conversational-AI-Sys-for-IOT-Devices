import os
import requests
import re
import json
from datetime import datetime
from langchain.output_parsers import StructuredOutputParser, ResponseSchema
import psycopg2
import pandas as pd

# DB config
DB_CONFIG = {
    "host": "localhost",
    "database": "smarthomes",
    "user": "postgres",
    "password": "asif12345",  
    "port": "5432"
}

# Response Schema for SQL generation
response_schemas = [
    ResponseSchema(
        name="sql",
        description="A valid SQL SELECT statement ending with a semicolon"
    )
]
output_parser = StructuredOutputParser.from_response_schemas(response_schemas)

# Response Schema for natural language response
nl_response_schemas = [
    ResponseSchema(
        name="response",
        description="A clear, human-readable response explaining the data results"
    )
]
nl_output_parser = StructuredOutputParser.from_response_schemas(nl_response_schemas)

# Format instructions
format_instructions = output_parser.get_format_instructions()
nl_format_instructions = nl_output_parser.get_format_instructions()

# GROQ API Key
api_key = "REDACTED_GROQ_API_KEY"

# Groq endpoint and headers
url = "https://api.groq.com/openai/v1/chat/completions"
headers = {
    "Authorization": f"Bearer {api_key}",
    "Content-Type": "application/json"
}

# Enhanced schema context
SCHEMA_CONTEXT = """ 
Database Schema:
TABLE: roles
├── id (UUID, PRIMARY KEY) - Unique identifier
├── role_name (VARCHAR(20)) - Role name ('admin' or 'user')
└── users (RELATIONSHIP) - Associated users

TABLE: users
├── id (UUID, PRIMARY KEY) - Unique identifier
├── username (VARCHAR(50)) - Unique username
├── role_id (UUID, FOREIGN KEY) - Reference to roles.id
├── created_at (TIMESTAMP WITH TIME ZONE) - Creation timestamp
├── updated_at (TIMESTAMP WITH TIME ZONE) - Last update timestamp
├── role (RELATIONSHIP) - Associated role
├── devices (RELATIONSHIP) - User's devices
└── conversations (RELATIONSHIP) - User's conversation history

TABLE: devices
├── id (UUID, PRIMARY KEY) - Unique identifier
├── user_id (UUID, FOREIGN KEY) - Reference to users.id (CASCADE on delete)
├── device_name (VARCHAR(100)) - Human-readable device name
├── created_at (TIMESTAMP WITH TIME ZONE) - Creation timestamp
├── updated_at (TIMESTAMP WITH TIME ZONE) - Last update timestamp
├── user (RELATIONSHIP) - Owner user
└── iot_data (RELATIONSHIP) - Device's telemetry data
TABLE: conversations
├── id (UUID, PRIMARY KEY) - Unique identifier
├── user_id (UUID, FOREIGN KEY) - Reference to users.id (CASCADE on delete)
├── user_query (TEXT) - User's natural language query
├── generated_sql (TEXT) - Generated SQL query
├── ai_response (TEXT) - AI response text
├── query_timestamp (TIMESTAMP WITH TIME ZONE) - When query was made
├── response_time_ms (INTEGER) - Response time in milliseconds
├── is_successful (BOOLEAN) - Whether query was successful
└── user (RELATIONSHIP) - Associated user

TABLE: iot_data
├── id (UUID, PRIMARY KEY) - Unique identifier
├── device_id (UUID, FOREIGN KEY) - Reference to devices.id (CASCADE on delete)
├── timestamp (TIMESTAMP WITH TIME ZONE) - When reading was taken
├── energy_consumed (DECIMAL(12,4)) - Energy consumption in watts
└── device (RELATIONSHIP) - Associated device

Relationships:
- roles (1) → users (many)
- users (1) → devices (many)
- users (1) → conversations (many)
- devices (1) → iot_data (many)

Sample Data:
- Devices: Kitchen Microwave, Kitchen Fridge, Living Room AC, Bedroom Light, Washing Machine ,Poll Pump
- Time ranges: Use relative terms like 'yesterday', 'last week', 'today'
- Energy values: Typically 0.1 to 50 kWh per reading
"""

def precheck_destructive_intent(question):
    destructive_patterns = [
        r'\b(delete|remove|drop|update|truncate|alter|create|insert|modify)\b',
        r'\b(reset|shutdown|kill|destroy|wipe|clear|erase|purge)\b',
        r'\b(grant|revoke|block|ban|deactivate|disable)\b',
        r'(--;|\/\*|\*\/)',
        r'\b(union|exec|execute|sp_|xp_)\b',
    ]
    question_lower = question.lower()
    for pattern in destructive_patterns:
        if re.search(pattern, question_lower):
            return True
    return False

def validate_sql_output(sql_query):
    if not sql_query or sql_query.strip() == "":
        return False
    sql_clean = re.sub(r'--.*$', '', sql_query, flags=re.MULTILINE)
    sql_clean = re.sub(r'/\*.*?\*/', '', sql_clean, flags=re.DOTALL).strip()
    if not re.search(r'(?i)^\s*select\b', sql_clean):
        return False
    destructive_keywords = [
        'delete', 'insert', 'update', 'drop', 'truncate', 'alter', 
        'create', 'grant', 'revoke', 'exec', 'execute'
    ]
    for keyword in destructive_keywords:
        if re.search(rf'\b{keyword}\b', sql_clean, re.IGNORECASE):
            return False
    return True

def get_enhanced_prompt(user_question):
    return f"""
You are a highly accurate, secure, and context-aware SQL generator for a Smart Home Energy Monitoring system. Your sole task is to convert complex natural language questions into safe and syntactically correct **PostgreSQL SELECT queries** using the schema below.

{SCHEMA_CONTEXT}

-------------------------------
✅ OBJECTIVE:
-------------------------------
Your job is to generate a PostgreSQL SELECT query that correctly answers the user's question using only the tables and fields from the schema provided.

- Only output raw SQL (no formatting, markdown, or explanation).
- Always end the SQL query with a semicolon.
- Use aliases `i` for `iot_data`, and `d` for `devices` wherever applicable.
- Handle time references like "from 2PM to 3PM today", "between 5pm and 6pm", "yesterday at 8PM", "this morning", or "last 24 hours" with accurate `timestamp` logic.
- Normalize and interpret time expressions to the current date/time context (e.g., "from 2PM to 3PM" means today).
- Be robust to phrasing variations like "air conditioner" vs "AC", "garage door" vs "Garage Door Motor", etc.
- Automatically include wildcards for partial matches in device names (`ILIKE '%name%'`).

-------------------------------
🚫 ABSOLUTE SECURITY RULES:
-------------------------------
1. ONLY generate SELECT queries — Never change or modify data.
2. Forbidden keywords: DELETE, INSERT, UPDATE, DROP, ALTER, CREATE, TRUNCATE, GRANT, REVOKE.
3. If the user question implies modifying or deleting data, respond with:
   ⛔ Not allowed
-------------------------------
📌 EXAMPLES:
-------------------------------
Q: "How much energy did my fridge use yesterday?"
→ SELECT SUM(energy_consumed) FROM iot_data WHERE device_id IN (SELECT id FROM devices WHERE device_name ILIKE '%fridge%' OR device_type ILIKE '%refrigerator%') AND DATE(timestamp) = CURRENT_DATE - INTERVAL '1 day';

Q: "Top 3 energy-consuming devices last week"
→ SELECT d.device_name, SUM(i.energy_consumed) as total FROM iot_data i JOIN devices d ON i.device_id = d.id WHERE timestamp >= CURRENT_DATE - INTERVAL '7 days' GROUP BY d.device_name ORDER BY total DESC LIMIT 3;

Q: "AC usage between 2PM and 4PM today"
→ SELECT SUM(i.energy_consumed) FROM iot_data i JOIN devices d ON i.device_id = d.id WHERE d.device_name ILIKE '%ac%' AND timestamp BETWEEN DATE_TRUNC('day', CURRENT_TIMESTAMP) + INTERVAL '14 hour' AND DATE_TRUNC('day', CURRENT_TIMESTAMP) + INTERVAL '16 hour';

Q: "Energy consumed by the Garage Door Motor from 2PM to 3PM"
→ SELECT SUM(i.energy_consumed) FROM iot_data i JOIN devices d ON i.device_id = d.id WHERE d.device_name ILIKE '%garage door motor%' AND timestamp BETWEEN DATE_TRUNC('day', CURRENT_TIMESTAMP) + INTERVAL '14 hour' AND DATE_TRUNC('day', CURRENT_TIMESTAMP) + INTERVAL '15 hour';

Q: "Show hourly energy consumption for AC yesterday"
→ SELECT DATE_TRUNC('hour', timestamp) as hour, SUM(i.energy_consumed) FROM iot_data i JOIN devices d ON i.device_id = d.id WHERE d.device_name ILIKE '%ac%' AND DATE(timestamp) = CURRENT_DATE - INTERVAL '1 day' GROUP BY hour ORDER BY hour;

-------------------------------
🎯 TASK:
-------------------------------
Your job is to generate the SQL query that correctly answers the question below using the schema above. The query must follow the security and syntax rules stated.

USER QUESTION: "{user_question}"

{format_instructions}

ONLY respond with the SQL query, no explanation or formatting. No extra characters. No markdown.
"""

def generate_natural_language_response(user_question, result_df):
    if result_df is None or result_df.empty:
        data_text = "No data found"
    else:
        data_text = result_df.to_string(index=False)
    
    prompt = f"""
Convert the database results into a clear human-readable sentence response for the user's question.

USER QUESTION: "{user_question}"

DATABASE RESULTS:
{data_text}

Provide a single sentence response that directly answers the user's question using the actual values from the data. Include device names and specific numbers.

{nl_format_instructions}
"""
    
    data = {
        "model": "deepseek-r1-distill-llama-70b",
        "messages": [
            {"role": "user", "content": prompt}
        ],
        "temperature": 0.1,
        "max_tokens": 300,
        "top_p": 0.9
    }
    
    try:
        response = requests.post(url, headers=headers, json=data, timeout=30)
        if response.status_code == 200:
            content = response.json()["choices"][0]["message"]["content"].strip()
            parsed = nl_output_parser.parse(content)
            return parsed["response"]
        else:
            return "Data retrieved successfully but response formatting failed."
    except:
        return data_text

def execute_sql_query(sql_query):
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cursor = conn.cursor()
        cursor.execute(sql_query)
        columns = [desc[0] for desc in cursor.description]
        results = cursor.fetchall()
        df = pd.DataFrame(results, columns=columns)
        cursor.close()
        conn.close()
        return df
    except psycopg2.Error as e:
        return None
    except Exception as e:
        return None

def process_smart_home_query(user_question: str):
    """
    Main function to process smart home energy queries
    Returns: dict with success status, response, and optional error
    """
    
    if not user_question or not user_question.strip():
        return {
            "success": False,
            "error": "Please provide a question.",
            "response": None
        }
    
    if precheck_destructive_intent(user_question):
        return {
            "success": False,
            "error": "Not allowed - Potentially harmful query detected",
            "response": None
        }

    # Generate SQL query
    prompt = get_enhanced_prompt(user_question)
    data = {
        "model": "deepseek-r1-distill-llama-70b",
        "messages": [
            {"role": "user", "content": prompt}
        ],
        "temperature": 0.1,
        "max_tokens": 500,
        "top_p": 0.9
    }
    
    try:
        response = requests.post(url, headers=headers, json=data, timeout=30)
        
        if response.status_code == 200:
            content = response.json()["choices"][0]["message"]["content"].strip()
            
            if "⛔" in content:
                return {
                    "success": False,
                    "error": "Not allowed - Query rejected by AI assistant",
                    "response": None
                }

            # Parse SQL
            try:
                parsed = output_parser.parse(content)
                sql_query = parsed["sql"].strip().rstrip(';') + ';'
            except Exception as e:
                return {
                    "success": False,
                    "error": "Failed to extract SQL using parser",
                    "response": None
                }

            if not validate_sql_output(sql_query):
                return {
                    "success": False,
                    "error": "Not allowed - Invalid or unsafe SQL generated",
                    "response": None
                }
            
            # Execute SQL query
            result_df = execute_sql_query(sql_query)
            
            if result_df is not None:
                # Generate natural language response
                natural_response = generate_natural_language_response(user_question, result_df)
                return {
                    "success": True,
                    "response": natural_response,
                    "sql_query": sql_query,
                    "raw_data": result_df.to_dict('records') if not result_df.empty else []
                }
            else:
                return {
                    "success": False,
                    "error": "No results returned or query failed",
                    "response": None
                }
        else:
            return {
                "success": False,
                "error": f"API Error: {response.status_code}",
                "response": None
            }
            
    except requests.exceptions.Timeout:
        return {
            "success": False,
            "error": "Request timed out. Please try again.",
            "response": None
        }
    except requests.exceptions.RequestException as e:
        return {
            "success": False,
            "error": f"Network error: {str(e)}",
            "response": None
        }
    except Exception as e:
        return {
            "success": False,
            "error": f"Unexpected error: {str(e)}",
            "response": None
        }
    