from sqlalchemy.orm import Session
from app.models.order import Order, OrderItem
from app.core.exceptions import NotFoundError


class OrderRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_all(self, skip: int = 0, limit: int = 100) -> list[Order]:
        return self.db.query(Order).order_by(Order.created_at.desc()).offset(skip).limit(limit).all()

    def count(self) -> int:
        return self.db.query(Order).count()

    def get_by_id(self, order_id: int) -> Order:
        order = self.db.get(Order, order_id)
        if not order:
            raise NotFoundError("Order", order_id)
        return order

    def create(self, order: Order) -> Order:
        self.db.add(order)
        self.db.flush()
        self.db.refresh(order)
        return order

    def delete(self, order_id: int) -> None:
        order = self.get_by_id(order_id)
        self.db.delete(order)
