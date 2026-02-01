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
        'value date': 'date',
        'trade date': 'date',
        'trans date': 'date',
        'txn date': 'date',
        'entry date': 'date',
        'date/time': 'date',
        'status': 'status',
        'nav': 'nav'
    }
    
    @staticmethod
    def parse_excel(file_content: bytes, fund_name: str = None, filename: str = None) -> List[Dict[str, Any]]:
        """
        Parse Excel or CSV file and extract transaction data
        
        Args:
            file_content: File bytes
            fund_name: Optional fund name if not in file
            filename: Original filename to determine file type
            
        Returns:
            List of transaction dictionaries
        """
        try:
            # Read file based on extension
            file_io = BytesIO(file_content)
            
            if filename and filename.endswith('.csv'):
                # Read CSV file
                df = pd.read_csv(file_io)
                # Normalize column names
                df.columns = df.columns.str.lower().str.strip()
                
            else:
                # Read Excel file - try to read all sheets
                excel_data = pd.read_excel(file_io, sheet_name=None)
                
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
            raise ValueError(f"Error parsing file: {str(e)}")
    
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
                        # Clean hidden characters like \u200c and surrounding whitespace
                        if isinstance(value, str):
                            value = value.replace('\u200c', '').strip()
                        transaction[system_field] = value
                
                # Skip if no amount
                if 'amount' not in transaction:
                    continue
                
                # Add fund name (now mandatory from global parameter)
                transaction['fund_name'] = fund_name
                
                # Parse date
                if 'date' in transaction:
                    try:
                        # Convert to datetime and then to date object
                        transaction['date'] = pd.to_datetime(transaction['date']).date()
                    except (ValueError, TypeError):
                        # Fallback if parsing fails
                        transaction['date'] = datetime.now().date()
                else:
                    transaction['date'] = datetime.now().date()
                
                # Convert amount to Decimal
                transaction['amount'] = Decimal(str(transaction['amount']))
                
                # Handle NAV and Units calculation
                has_nav = 'nav' in transaction and pd.notna(transaction['nav'])
                has_units = 'units' in transaction and pd.notna(transaction['units'])
                
                if has_nav and has_units:
                    # Both provided - use as is
                    transaction['nav'] = Decimal(str(transaction['nav']))
                    transaction['units'] = Decimal(str(transaction['units']))
                elif has_units and not has_nav:
                    # Calculate NAV from amount/units
                    transaction['units'] = Decimal(str(transaction['units']))
                    transaction['nav'] = transaction['amount'] / transaction['units']
                elif has_nav and not has_units:
                    # Calculate units from amount/NAV
                    transaction['nav'] = Decimal(str(transaction['nav']))
                    transaction['units'] = transaction['amount'] / transaction['nav']
                else:
                    # Neither provided - default NAV and calculate units
                    transaction['nav'] = Decimal('10.0000')
                    transaction['units'] = transaction['amount'] / transaction['nav']
                
                # Set status
                if 'status' not in transaction:
                    transaction['status'] = 'completed'
                
                transactions.append(transaction)
                
            except Exception as e:
                # Skip invalid rows
                continue
        
        return transactions
