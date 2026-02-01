from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .routes import auth, transactions, future_sips, portfolio, funds

# Create FastAPI app
app = FastAPI(
    title="MySIP Tracker Nepal",
    description="Personal SIP portfolio tracking tool for Nepal investors",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api")
app.include_router(transactions.router, prefix="/api")
app.include_router(future_sips.router, prefix="/api")
app.include_router(portfolio.router, prefix="/api")
app.include_router(funds.router, prefix="/api")


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "MySIP Tracker Nepal API",
        "version": "1.0.0",
        "docs": "/docs"
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}
