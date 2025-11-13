"""Pydantic schemas shared across the API."""
from datetime import datetime
from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field


class RequestStatus(str, Enum):
    """Lifecycle states for a break-glass request."""

    pending = "pending"
    approved = "approved"
    rejected = "rejected"
    expired = "expired"


class BreakGlassRequestBase(BaseModel):
    requester: str = Field(..., description="Email of the engineer requesting access.")
    cloud_provider: str = Field(..., description="Provider identifier such as aws, gcp, azure.")
    account_id: str = Field(..., description="Account / subscription ID.")
    project: str = Field(..., description="Project or workload that needs access.")
    requested_role: str = Field(..., description="Role or permission set being requested.")
    duration_minutes: int = Field(30, description="How long access should remain active.")
    reason: str = Field(..., description="Business justification for elevated access.")


class BreakGlassRequestCreate(BreakGlassRequestBase):
    pass


class BreakGlassRequest(BreakGlassRequestBase):
    id: str
    status: RequestStatus = RequestStatus.pending
    created_at: datetime
    updated_at: datetime
    approved_at: Optional[datetime] = None
    expires_at: Optional[datetime] = None
    approver: Optional[str] = Field(None, description="Security admin that fulfilled the request.")
    decision_comment: Optional[str] = Field(None, description="Notes from the approver.")

    class Config:
        orm_mode = True

