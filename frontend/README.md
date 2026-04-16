# EnergyMind - Smart Energy Management Dashboard

A modern, responsive React application for smart energy management with AI-powered insights and device monitoring.

## Features

- 🔐 **Authentication System**: Login and registration with admin/user roles
- 👑 **Admin Dashboard**: System overview with user management
- 👤 **User Dashboard**: Personal energy monitoring and device management
- 💬 **AI Assistant**: Intelligent conversation interface for energy optimization
- 📱 **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- 🎨 **Modern UI**: Beautiful animations with Framer Motion and TailwindCSS

## Tech Stack

- **React 18** - Modern React with hooks
- **Framer Motion** - Smooth animations and transitions
- **TailwindCSS** - Utility-first CSS framework
- **Lucide React** - Beautiful icon library
- **Responsive Design** - Mobile-first approach

## Quick Start

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd energymind-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

## Usage

### Login Credentials

- **Admin Access**: 
  - Email: `admin@energymind.com`
  - Password: `admin123`

- **Regular User**: 
  - Use any email/password combination (demo mode)

### Features Overview

#### 🔐 Login/Register
- Clean, centered forms with smooth animations
- Password visibility toggle
- Form validation and loading states

#### 👑 Admin Dashboard
- System statistics (users, devices, active sessions)
- User management with detailed user list
- Collapsible sidebar with hover animations

#### 👤 User Dashboard
- **Dashboard**: Personal overview with energy statistics
- **Devices**: Manage and monitor connected devices
- **Conversation**: AI-powered energy optimization assistant

#### 📱 Device Management
- Add/remove devices with confirmation modals
- Real-time power usage monitoring
- Time-based filtering (24h, 3d, 7d, 1m, custom)
- Telemetry data upload functionality

#### 💬 AI Assistant
- Natural language interface for energy queries
- Sample questions for quick start
- Real-time typing indicators
- Data visualization for energy insights

## Project Structure

```
src/
├── App.js              # Main application component
├── index.js            # Application entry point
├── index.css           # Global styles and TailwindCSS
└── components/         # Reusable components (if needed)

public/
├── index.html          # HTML template
└── manifest.json       # PWA manifest

Configuration Files:
├── package.json        # Dependencies and scripts
├── tailwind.config.js  # TailwindCSS configuration
└── postcss.config.js   # PostCSS configuration
```

## Design System

### Colors
- **Primary**: Blue gradient (`from-blue-500 to-purple-600`)
- **Background**: Dark slate gradient (`from-slate-900 via-slate-800 to-slate-900`)
- **Text**: White and slate variations
- **Accents**: Green (success), Red (error), Yellow (warning)

### Typography
- **Font**: Inter (Google Fonts)
- **Weights**: 300-900
- **Responsive**: Scales appropriately across devices

### Animations
- **Framer Motion**: Smooth page transitions and hover effects
- **CSS Transitions**: Consistent timing (150ms) and easing
- **Loading States**: Skeleton screens and spinners

## Development

### Available Scripts

- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run tests
- `npm eject` - Eject from Create React App

### Code Style

- **Components**: Functional components with hooks
- **Styling**: TailwindCSS utility classes
- **Animations**: Framer Motion for complex animations
- **State Management**: React useState and useEffect
- **Props**: Destructured props with default values

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the repository. 