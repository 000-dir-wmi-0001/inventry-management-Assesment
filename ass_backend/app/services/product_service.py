from sqlalchemy.orm import Session
from app.repositories.product_repository import ProductRepository
from app.schemas.product import ProductCreate, ProductUpdate, ProductResponse
from app.schemas.common import Paginated


class ProductService:
    def __init__(self, db: Session):
        self.repo = ProductRepository(db)
        self.db = db

    def get_all(self, skip: int, limit: int, search: str | None) -> Paginated[ProductResponse]:
        items = self.repo.get_all(skip, limit, search)
        total = self.repo.count(search)
        return Paginated(items=items, total=total)

    def get_by_id(self, product_id: int) -> ProductResponse:
        return self.repo.get_by_id(product_id)

    def create(self, data: ProductCreate) -> ProductResponse:
        product = self.repo.create(data)
        self.db.commit()
        self.db.refresh(product)
        return product

    def update(self, product_id: int, data: ProductUpdate) -> ProductResponse:
        product = self.repo.update(product_id, data)
        self.db.commit()
        self.db.refresh(product)
        return product

    def delete(self, product_id: int) -> None:
        self.repo.delete(product_id)
        self.db.commit()
