from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.models.customer import Customer
from app.schemas.customer import CustomerCreate
from app.core.exceptions import ConflictError, NotFoundError


class CustomerRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_all(self, skip: int = 0, limit: int = 100, search: str | None = None) -> list[Customer]:
        q = self.db.query(Customer)
        if search:
            q = q.filter(
                Customer.full_name.ilike(f"%{search}%") | Customer.email.ilike(f"%{search}%")
            )
        return q.offset(skip).limit(limit).all()

    def count(self, search: str | None = None) -> int:
        q = self.db.query(Customer)
        if search:
            q = q.filter(
                Customer.full_name.ilike(f"%{search}%") | Customer.email.ilike(f"%{search}%")
            )
        return q.count()

    def get_by_id(self, customer_id: int) -> Customer:
        customer = self.db.get(Customer, customer_id)
        if not customer:
            raise NotFoundError("Customer", customer_id)
        return customer

    def create(self, data: CustomerCreate) -> Customer:
        customer = Customer(**data.model_dump())
        self.db.add(customer)
        try:
            self.db.flush()
        except IntegrityError:
            self.db.rollback()
            raise ConflictError(f"Email '{data.email}' already registered")
        return customer

    def delete(self, customer_id: int) -> None:
        customer = self.get_by_id(customer_id)
        self.db.delete(customer)
