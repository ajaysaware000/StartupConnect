from datetime import date
from typing import Optional

from pydantic import BaseModel, Field


# Startup Progress Models

class StartupProgressCreate(BaseModel):
    startup_id: Optional[int] = None
    startup_name: str = Field(..., min_length=2, max_length=200)
    sector: Optional[str] = None
    current_goal: str = Field(..., min_length=2, max_length=255)
    progress_percentage: int = Field(default=0, ge=0, le=100)
    status: str = "Not Started"
    deadline: Optional[date] = None


class StartupProgressUpdate(BaseModel):
    startup_id: Optional[int] = None
    startup_name: Optional[str] = Field(
        default=None, min_length=2, max_length=200
    )
    sector: Optional[str] = None
    current_goal: Optional[str] = Field(
        default=None, min_length=2, max_length=255
    )
    progress_percentage: Optional[int] = Field(
        default=None, ge=0, le=100
    )
    status: Optional[str] = None
    deadline: Optional[date] = None


# Startup Milestone Models

class StartupMilestoneCreate(BaseModel):
    progress_id: int
    milestone_title: str = Field(
        ..., min_length=2, max_length=200
    )
    description: Optional[str] = None
    target_date: Optional[date] = None
    completion_date: Optional[date] = None
    status: str = "Pending"


class StartupMilestoneUpdate(BaseModel):
    milestone_title: Optional[str] = Field(
        default=None, min_length=2, max_length=200
    )
    description: Optional[str] = None
    target_date: Optional[date] = None
    completion_date: Optional[date] = None
    status: Optional[str] = None