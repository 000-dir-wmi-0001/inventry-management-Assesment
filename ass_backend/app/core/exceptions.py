from fastapi import HTTPException


class NotFoundError(HTTPException):
    def __init__(self, resource: str, id: int):
        super().__init__(status_code=404, detail=f"{resource} with id {id} not found")


class ConflictError(HTTPException):
    def __init__(self, detail: str):
        super().__init__(status_code=409, detail=detail)


class BadRequestError(HTTPException):
    def __init__(self, detail: str):
        super().__init__(status_code=400, detail=detail)
