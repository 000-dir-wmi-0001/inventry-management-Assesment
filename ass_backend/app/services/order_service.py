from decimal import Decimal
from sqlalchemy.orm import Session
from app.models.order import Order, OrderItem
from app.repositories.order_repository import OrderRepository
from app.repositories.product_repository import ProductRepository
from app.repositories.customer_repository import CustomerRepository
from app.schemas.order import OrderCreate, OrderResponse
from app.schemas.common import Paginated
from app.core.exceptions import BadRequestError


class OrderService:
    def __init__(self, db: Session):
        self.order_repo = OrderRepository(db)
        self.product_repo = ProductRepository(db)
        self.customer_repo = CustomerRepository(db)
        self.db = db

    def get_all(self, skip: int, limit: int) -> Paginated[OrderResponse]:
        items = self.order_repo.get_all(skip, limit)
        total = self.order_repo.count()
        return Paginated(items=items, total=total)

    def get_by_id(self, order_id: int) -> OrderResponse:
        return self.order_repo.get_by_id(order_id)

    def create(self, data: OrderCreate) -> OrderResponse:
        self.customer_repo.get_by_id(data.customer_id)  # validates existence

        total = Decimal("0")
        order_items = []

        for item in data.items:
            product = self.product_repo.get_by_id(item.product_id)
            if product.quantity < item.quantity:
                raise BadRequestError(
                    f"Insufficient stock for '{product.name}': available {product.quantity}, requested {item.quantity}"
                )
            product.quantity -= item.quantity
            unit_price = Decimal(str(product.price))
            total += unit_price * item.quantity
            order_items.append(
                OrderItem(product_id=item.product_id, quantity=item.quantity, unit_price=unit_price)
            )

        order = Order(customer_id=data.customer_id, total_amount=total, items=order_items)
        order = self.order_repo.create(order)
        self.db.commit()
        self.db.refresh(order)
        return order

    def delete(self, order_id: int) -> None:
        self.order_repo.delete(order_id)
        self.db.commit()
