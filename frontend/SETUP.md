# EnergyMind Frontend Setup

## Environment Configuration

Create a `.env` file in the root directory with the following content:

```
REACT_APP_API_BASE_URL=http://localhost:8000
```

Replace `http://localhost:8000` with your actual backend URL.

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

## Backend Integration

The frontend is configured to work with the following backend endpoints:

- `POST /auth/login` - User login
- `POST /auth/register` - User registration  
- `GET /admin/dashboard` - Admin dashboard data
- `GET /user/{user_id}/devices` - User devices data
- `POST /query` - AI chatbot queries
- `POST /generate_data` - Generate device data

## Features

- ✅ React Router for proper URL navigation
- ✅ Authentication with JWT tokens
- ✅ Admin and User dashboards
- ✅ Device management
- ✅ AI chatbot integration
- ✅ Real-time data visualization
- ✅ Responsive design with Tailwind CSS
- ✅ Modern UI with Framer Motion animations

## Fixed Issues

- ✅ Added React Router for proper URL routing
- ✅ Fixed API integration with backend endpoints
- ✅ Corrected data structure handling
- ✅ Improved error handling and loading states
- ✅ Fixed authentication flow
- ✅ Updated component props and state management
- ✅ Enhanced UI consistency and responsiveness 