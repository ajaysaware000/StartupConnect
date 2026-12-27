from datetime import date
from typing import Optional

from pydantic import BaseModel, Field


# Program Models

class ProgramCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    program_type: str
    description: Optional[str] = None
    start_date: date
    end_date: Optional[date] = None
    location: Optional[str] = None
    capacity: Optional[int] = Field(default=None, gt=0)
    status: str = "Upcoming"
    incubator_id: Optional[int] = None


class ProgramUpdate(BaseModel):
    title: Optional[str] = Field(
        default=None, min_length=2, max_length=200
    )
    program_type: Optional[str] = None
    description: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    location: Optional[str] = None
    capacity: Optional[int] = Field(default=None, gt=0)
    status: Optional[str] = None
    incubator_id: Optional[int] = None