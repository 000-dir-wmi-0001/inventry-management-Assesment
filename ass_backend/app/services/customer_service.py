from sqlalchemy.orm import Session
from app.repositories.customer_repository import CustomerRepository
from app.schemas.customer import CustomerCreate, CustomerResponse
from app.schemas.common import Paginated


class CustomerService:
    def __init__(self, db: Session):
        self.repo = CustomerRepository(db)
        self.db = db

    def get_all(self, skip: int, limit: int, search: str | None) -> Paginated[CustomerResponse]:
        items = self.repo.get_all(skip, limit, search)
        total = self.repo.count(search)
        return Paginated(items=items, total=total)

    def get_by_id(self, customer_id: int) -> CustomerResponse:
        return self.repo.get_by_id(customer_id)

    def create(self, data: CustomerCreate) -> CustomerResponse:
        customer = self.repo.create(data)
        self.db.commit()
        self.db.refresh(customer)
        return customer

    def delete(self, customer_id: int) -> None:
        self.repo.delete(customer_id)
        self.db.commit()
