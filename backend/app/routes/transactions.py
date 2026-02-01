from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional
from uuid import UUID

from ..database import get_db
from ..models.user import User
from ..models.transaction import Transaction
from ..schemas.transaction import TransactionCreate, TransactionResponse, ExcelUploadResponse
from ..services.auth_service import get_current_user
from ..services.excel_parser import ExcelParser

router = APIRouter(prefix="/transactions", tags=["Transactions"])


@router.post("/", response_model=TransactionResponse, status_code=status.HTTP_201_CREATED)
async def create_transaction(
    transaction_data: TransactionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new transaction manually"""
    
    # Calculate units if not provided
    units = transaction_data.units
    if units is None:
        units = transaction_data.amount / transaction_data.nav
    
    new_transaction = Transaction(
        user_id=current_user.id,
        fund_name=transaction_data.fund_name,
        date=transaction_data.date,
        amount=transaction_data.amount,
        nav=transaction_data.nav,
        units=units,
        source="manual",
        status=transaction_data.status
    )
    
    db.add(new_transaction)
    db.commit()
    db.refresh(new_transaction)
    
    return new_transaction


@router.get("/", response_model=List[TransactionResponse])
async def get_transactions(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
    fund_name: Optional[str] = None
):
    """Get all transactions for current user"""
    
    query = db.query(Transaction).filter(Transaction.user_id == current_user.id)
    
    if fund_name:
        query = query.filter(Transaction.fund_name == fund_name)
    
    transactions = query.order_by(Transaction.date.desc()).all()
    return transactions


@router.get("/{transaction_id}", response_model=TransactionResponse)
async def get_transaction(
    transaction_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific transaction"""
    
    transaction = db.query(Transaction).filter(
        Transaction.id == transaction_id,
        Transaction.user_id == current_user.id
    ).first()
    
    if not transaction:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Transaction not found"
        )
    
    return transaction


@router.delete("/{transaction_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_transaction(
    transaction_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a transaction"""
    
    transaction = db.query(Transaction).filter(
        Transaction.id == transaction_id,
        Transaction.user_id == current_user.id
    ).first()
    
    if not transaction:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Transaction not found"
        )
    
    db.delete(transaction)
    db.commit()
    
    return None


@router.post("/upload-excel", response_model=ExcelUploadResponse)
async def upload_excel(
    file: UploadFile = File(...),
    fund_name: str = Form(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Upload Excel file and parse transactions"""
    
    # Validate fund name
    if not fund_name or not fund_name.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Fund name is required"
        )
    
    fund_name = fund_name.strip()
    
    # Validate file type
    if not file.filename.endswith(('.xlsx', '.xls', '.csv')):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only Excel (.xlsx, .xls) and CSV (.csv) files are allowed"
        )
    
    try:
        # Read file content
        content = await file.read()
        
        # Parse file (Excel or CSV)
        parsed_transactions = ExcelParser.parse_excel(content, fund_name, file.filename)
        
        if not parsed_transactions:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No valid transactions found in Excel file"
            )
        
        # Create transactions in database
        created_transactions = []
        for trans_data in parsed_transactions:
            transaction = Transaction(
                user_id=current_user.id,
                fund_name=trans_data['fund_name'],
                date=trans_data['date'],
                amount=trans_data['amount'],
                nav=trans_data['nav'],
                units=trans_data['units'],
                source="excel",
                status=trans_data.get('status', 'completed')
            )
            db.add(transaction)
            created_transactions.append(transaction)
        
        db.commit()
        
        # Refresh all transactions
        for transaction in created_transactions:
            db.refresh(transaction)
        
        return {
            "message": f"Successfully imported {len(created_transactions)} transactions",
            "transactions_created": len(created_transactions),
            "transactions": created_transactions
        }
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error processing Excel file: {str(e)}"
        )
