from sqlalchemy import Column, Integer, String, Boolean, DateTime, Float, ForeignKey, Text, JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from app.db import Base

class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True) # Max length for ID is handled by Integer type
    description = Column(Text, nullable=False) # Text type handles arbitrary length
    severity = Column(String(32), nullable=False, index=True) # Max length 32
    source_ip = Column(String(45), nullable=True) # Max length 45 for IPv6
    destination_ip = Column(String(45), nullable=True) # Max length 45 for IPv6
    timestamp = Column(DateTime(timezone=True), server_default=func.now(), nullable=False, index=True)
    alert_type = Column(String(64), nullable=True, index=True) # Max length 64
    handled = Column(Boolean, default=False, nullable=False)
    score = Column(Float, nullable=True)

    audits = relationship("Audit", back_populates="alert", cascade="all, delete-orphan")

class Asset(Base):
    __tablename__ = "assets"

    id = Column(Integer, primary_key=True, index=True) # Max length for ID is handled by Integer type
    ip_address = Column(String(45), nullable=False, unique=True, index=True) # Max length 45 for IPv6
    hostname = Column(String(255), nullable=True, unique=True) # Max length 255
    mac_address = Column(String(17), nullable=True, unique=True) # Max length 17
    os_type = Column(String(64), nullable=True) # Max length 64
    status = Column(String(32), default="online", nullable=False) # e.g., online, offline, isolated
    last_seen = Column(DateTime(timezone=True), server_default=func.now())

class Audit(Base):
    __tablename__ = "audits"

    id = Column(Integer, primary_key=True, index=True)
    alert_id = Column(Integer, ForeignKey("alerts.id", ondelete="CASCADE"), nullable=True, index=True) # Max length for ID is handled by Integer type
    actor = Column(String(128), nullable=False, default="system") # Max length 128
    action = Column(String(64), nullable=False) # Max length 64
    note = Column(Text, nullable=True) # Text type handles arbitrary length
    ai_explanation = Column(Text, nullable=True) # Text type handles arbitrary length
    payload = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    alert = relationship("Alert", back_populates="audits")
