import pandas as pd
from typing import List, Dict, Any
from decimal import Decimal
from datetime import datetime
from io import BytesIO


class ExcelParser:
    """Service for parsing broker Excel files"""
    
    # Column mapping from Excel to system fields
    COLUMN_MAPPING = {
        'quantity/units': 'units',
        'units': 'units',
        'quantity': 'units',
        'amount': 'amount',
        'applied date': 'date',
        'date': 'date',
        'transaction date': 'date',
        'status': 'status',
        'fund name': 'fund_name',
        'scheme name': 'fund_name',
        'nav': 'nav'
    }
    
    @staticmethod
    def parse_excel(file_content: bytes, fund_name: str = None) -> List[Dict[str, Any]]:
        """
        Parse Excel file and extract transaction data
        
        Args:
            file_content: Excel file bytes
            fund_name: Optional fund name if not in Excel
            
        Returns:
            List of transaction dictionaries
        """
        try:
            # Read Excel file
            excel_file = BytesIO(file_content)
            
            # Try to read all sheets
            excel_data = pd.read_excel(excel_file, sheet_name=None)
            
            # Find the sheet with transaction data
            df = ExcelParser._find_transaction_sheet(excel_data)
            
            if df is None or df.empty:
                raise ValueError("No valid transaction data found in Excel file")
            
            # Normalize column names
            df.columns = df.columns.str.lower().str.strip()
            
            # Extract and map required fields
            transactions = ExcelParser._extract_transactions(df, fund_name)
            
            return transactions
            
        except Exception as e:
            raise ValueError(f"Error parsing Excel file: {str(e)}")
    
    @staticmethod
    def _find_transaction_sheet(excel_data: Dict[str, pd.DataFrame]) -> pd.DataFrame:
        """Find the sheet containing transaction data"""
        for sheet_name, df in excel_data.items():
            # Check if sheet has required columns
            columns = df.columns.str.lower().str.strip()
            if any(col in columns for col in ['amount', 'quantity', 'units']):
                return df
        
        # If no specific sheet found, return first sheet
        return list(excel_data.values())[0] if excel_data else None
    
    @staticmethod
    def _extract_transactions(df: pd.DataFrame, fund_name: str = None) -> List[Dict[str, Any]]:
        """Extract transaction data from DataFrame"""
        transactions = []
        
        # Map columns
        column_map = {}
        for col in df.columns:
            mapped = ExcelParser.COLUMN_MAPPING.get(col)
            if mapped:
                column_map[col] = mapped
        
        for _, row in df.iterrows():
            try:
                transaction = {}
                
                # Extract mapped fields
                for excel_col, system_field in column_map.items():
                    value = row[excel_col]
                    if pd.notna(value):
                        transaction[system_field] = value
                
                # Skip if no amount
                if 'amount' not in transaction:
                    continue
                
                # Add fund name
                if 'fund_name' not in transaction:
                    if fund_name:
                        transaction['fund_name'] = fund_name
                    else:
                        transaction['fund_name'] = "Unknown Fund"
                
                # Parse date
                if 'date' in transaction:
                    if isinstance(transaction['date'], str):
                        transaction['date'] = pd.to_datetime(transaction['date']).date()
                    elif isinstance(transaction['date'], pd.Timestamp):
                        transaction['date'] = transaction['date'].date()
                else:
                    transaction['date'] = datetime.now().date()
                
                # Convert amount to Decimal
                transaction['amount'] = Decimal(str(transaction['amount']))
                
                # Handle NAV and Units
                if 'nav' in transaction and pd.notna(transaction['nav']):
                    transaction['nav'] = Decimal(str(transaction['nav']))
                else:
                    # Default NAV if not provided
                    transaction['nav'] = Decimal('10.0000')
                
                # Calculate units if not provided
                if 'units' not in transaction or pd.isna(transaction.get('units')):
                    transaction['units'] = transaction['amount'] / transaction['nav']
                else:
                    transaction['units'] = Decimal(str(transaction['units']))
                
                # Set status
                if 'status' not in transaction:
                    transaction['status'] = 'completed'
                
                transactions.append(transaction)
                
            except Exception as e:
                # Skip invalid rows
                continue
        
        return transactions
