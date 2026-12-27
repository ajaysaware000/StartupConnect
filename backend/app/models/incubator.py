from typing import Optional

from pydantic import BaseModel, Field


class IncubatorCreate(BaseModel):
    name: str = Field(..., min_length=2)
    description: Optional[str] = None
    location: Optional[str] = None
    status: str = "Active"