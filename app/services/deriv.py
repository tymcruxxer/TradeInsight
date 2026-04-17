import json
import websockets
import asyncio
from datetime import datetime
from typing import List, Dict, Any
import logging

logger = logging.getLogger(__name__)

class DerivService:
    def __init__(self, api_token: str):
        self.api_token = api_token
        self.app_id = 1089 # Default app_id
        self.ws_url = f"wss://ws.binaryws.com/websockets/v3?app_id={self.app_id}"

    async def fetch_trades(self) -> List[Dict[str, Any]]:
        try:
            async with websockets.connect(self.ws_url) as websocket:
                # Authenticate
                auth_req = {"authorize": self.api_token}
                await websocket.send(json.dumps(auth_req))
                auth_res = json.loads(await websocket.recv())
                
                if "error" in auth_res:
                    logger.error(f"Deriv Auth Error: {auth_res['error']['message']}")
                    raise ValueError(f"Authentication failed: {auth_res['error']['message']}")

                # Fetch profit table (completed trades)
                req = {
                    "profit_table": 1,
                    "description": 1,
                    "limit": 100
                }
                await websocket.send(json.dumps(req))
                res = json.loads(await websocket.recv())

                if "error" in res:
                    logger.error(f"Deriv Profit Table Error: {res['error']['message']}")
                    raise ValueError(f"Failed to fetch trades: {res['error']['message']}")

                transactions = res.get("profit_table", {}).get("transactions", [])
                
                normalized_trades = []
                for tx in transactions:
                    open_time = datetime.fromtimestamp(tx.get("purchase_time", 0))
                    close_time = datetime.fromtimestamp(tx.get("sell_time", 0))
                    duration = int((close_time - open_time).total_seconds())
                    
                    trade = {
                        "symbol": tx.get("display_name") or tx.get("symbol") or tx.get("shortcode", "UNKNOWN"),
                        "entry_price": float(tx.get("buy_price", 0)),
                        "exit_price": float(tx.get("sell_price", 0)),
                        "profit_loss": float(tx.get("sell_price", 0)) - float(tx.get("buy_price", 0)), # Simplified PnL
                        "trade_type": "buy", # Deriv options are complex, defaulting to buy for schema
                        "open_time": open_time,
                        "close_time": close_time,
                        "duration": duration if duration > 0 else 0
                    }
                    normalized_trades.append(trade)
                    normalized_trades.sort(key=lambda x: x["open_time"], reverse=True)
                            
                return normalized_trades

        except Exception as e:
            logger.error(f"Deriv API connection error: {str(e)}")
            raise ValueError(f"Failed to connect to Deriv API: {str(e)}")
