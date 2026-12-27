
from typing import Optional, Literal
from pydantic import BaseModel, EmailStr


class SettingsUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    organization: Optional[str] = None
    designation: Optional[str] = None

    email_notifications: Optional[bool] = None
    startup_notifications: Optional[bool] = None
    mentor_notifications: Optional[bool] = None
    investor_notifications: Optional[bool] = None
    program_notifications: Optional[bool] = None
    system_notifications: Optional[bool] = None

    theme: Optional[Literal["light", "dark", "system"]] = None

    language: Optional[
        Literal["English", "Hindi", "Kannada", "Marathi"]
    ] = None
