from typing import Optional

from pydantic import BaseModel


# Notification Models

class NotificationCreate(BaseModel):
    title: str
    message: str
    category: str = "System"
    is_read: bool = False


class NotificationUpdate(BaseModel):
    title: Optional[str] = None
    message: Optional[str] = None
    category: Optional[str] = None
    is_read: Optional[bool] = None


class NotificationReadUpdate(BaseModel):
    is_read: bool