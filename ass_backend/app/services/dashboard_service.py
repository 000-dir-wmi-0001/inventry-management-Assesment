from sqlalchemy.orm import Session
from app.models.product import Product
from app.models.customer import Customer
from app.models.order import Order
from app.schemas.dashboard import DashboardStats
from app.schemas.product import ProductResponse


class DashboardService:
    def __init__(self, db: Session):
        self.db = db

    def get_stats(self) -> DashboardStats:
        total_products = self.db.query(Product).count()
        total_customers = self.db.query(Customer).count()
        total_orders = self.db.query(Order).count()
        low_stock = self.db.query(Product).filter(Product.quantity <= 5).all()
        return DashboardStats(
            total_products=total_products,
            total_customers=total_customers,
            total_orders=total_orders,
            low_stock_products=[ProductResponse.model_validate(p) for p in low_stock],
        )
