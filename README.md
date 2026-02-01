# MySIP Tracker Nepal 🇳🇵

A personal SIP (Systematic Investment Plan) portfolio tracking tool designed for Nepal investors. Track your mutual fund investments, analyze returns, and plan future SIPs with ease.

## 🌟 Features

- **User Authentication**: Secure JWT-based login and registration
- **Excel Upload**: Import transactions from broker Excel files with intelligent parsing
- **Manual Entry**: Add transactions manually with auto-unit calculation
- **Portfolio Analytics**: 
  - Total invested amount
  - Current portfolio value
  - Gain/Loss tracking
  - Return percentage
- **Historical Tracking**: View portfolio growth over time with interactive charts
- **Fund-wise Summary**: Detailed breakdown by mutual fund
- **Future SIP Planning**: Plan and track upcoming investments

## 🛠 Technology Stack

### Backend
- **FastAPI**: Modern Python web framework
- **PostgreSQL**: Robust relational database
- **SQLAlchemy**: ORM for database operations
- **Alembic**: Database migrations
- **Pandas**: Excel file parsing
- **JWT**: Secure authentication

### Frontend
- **React 18**: Modern UI library
- **TypeScript**: Type-safe JavaScript
- **Redux Toolkit**: State management
- **Tailwind CSS**: Utility-first styling
- **Recharts**: Interactive charts
- **Axios**: HTTP client
- **React Router**: Navigation

### DevOps
- **Docker**: Containerization
- **Docker Compose**: Multi-container orchestration
- **Nginx**: Frontend web server

## 📋 Prerequisites

- Docker and Docker Compose
- Git

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd "Sip Tracker"
```

### 2. Set Up Environment Variables

Create a `.env` file in the `backend` directory:

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env` and update the `SECRET_KEY`:

```env
SECRET_KEY=your-very-secure-secret-key-here
```

### 3. Start the Application

```bash
docker-compose up --build
```

This will:
- Start PostgreSQL database
- Run database migrations
- Start FastAPI backend on `http://localhost:8000`
- Start React frontend on `http://localhost`

### 4. Access the Application

- **Frontend**: http://localhost
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs

### 5. Create Your Account

1. Navigate to http://localhost
2. Click "Register here"
3. Create your account
4. Login and start tracking your SIPs!

## 📊 Usage Guide

### Uploading Excel Files

1. Go to **Transactions** page
2. Use the **Upload Excel File** section
3. Optionally enter fund name if not in Excel
4. Select your broker's Excel file
5. Click **Upload & Import**

**Supported Excel Format:**
- Columns: `Quantity/Units`, `Amount`, `Applied Date`, `Status`
- Extra columns and sheets are automatically ignored
- Missing units are auto-calculated using Amount/NAV

### Adding Manual Transactions

1. Go to **Transactions** page
2. Use the **Add Manual Transaction** form
3. Fill in:
   - Fund Name
   - Date
   - Amount (NPR)
   - NAV
   - Units (optional - auto-calculated if blank)
4. Click **Add Transaction**

### Planning Future SIPs

1. Go to **Future SIPs** page
2. Fill in the form:
   - Fund Name
   - Planned Date
   - Planned Amount
3. Click **Add Future SIP**

## 🔧 Development

### Backend Development

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
alembic upgrade head

# Start development server
uvicorn app.main:app --reload
```

### Frontend Development

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

## 📁 Project Structure

```
Sip Tracker/
├── backend/
│   ├── app/
│   │   ├── models/          # Database models
│   │   ├── routes/          # API endpoints
│   │   ├── schemas/         # Pydantic schemas
│   │   ├── services/        # Business logic
│   │   ├── config.py        # Configuration
│   │   ├── database.py      # Database setup
│   │   └── main.py          # FastAPI app
│   ├── alembic/             # Database migrations
│   ├── requirements.txt     # Python dependencies
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/             # API integration
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── store/           # Redux store
│   │   ├── App.jsx          # Main app component
│   │   └── main.jsx         # Entry point
│   ├── package.json         # Node dependencies
│   └── Dockerfile
└── docker-compose.yml       # Docker orchestration
```

## 🔐 Security Notes

- Change the `SECRET_KEY` in production
- Use strong database passwords
- Enable HTTPS in production
- Keep dependencies updated

## 🐛 Troubleshooting

### Database Connection Issues

```bash
# Check if database is running
docker-compose ps

# View database logs
docker-compose logs db

# Restart database
docker-compose restart db
```

### Frontend Not Loading

```bash
# Rebuild frontend
docker-compose up --build frontend

# Check frontend logs
docker-compose logs frontend
```

### Backend API Errors

```bash
# View backend logs
docker-compose logs backend

# Run migrations manually
docker-compose exec backend alembic upgrade head
```

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user

### Transactions
- `GET /api/transactions` - Get all transactions
- `POST /api/transactions` - Create transaction
- `DELETE /api/transactions/{id}` - Delete transaction
- `POST /api/transactions/upload-excel` - Upload Excel file

### Portfolio
- `GET /api/portfolio/metrics` - Get portfolio metrics
- `GET /api/portfolio/fund-summaries` - Get fund summaries
- `GET /api/portfolio/historical` - Get historical data
- `GET /api/portfolio/analytics` - Get complete analytics

### Future SIPs
- `GET /api/future-sips` - Get all future SIPs
- `POST /api/future-sips` - Create future SIP
- `DELETE /api/future-sips/{id}` - Delete future SIP

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

Built for personal portfolio management in Nepal 🇳🇵

---

**Happy Investing! 📈**
