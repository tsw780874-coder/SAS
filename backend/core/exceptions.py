"""
SAS Domain Exceptions — typed errors for traceable failure handling.

Every exception maps to a specific failure mode in the Agent pipeline.
When caught, they produce structured error output (never bare 500s).
"""


class SASException(Exception):
    """Base exception for all SAS errors."""
    code: str = "INTERNAL_ERROR"
    message: str = "An internal error occurred"

    def __init__(self, detail: str = "", **kwargs):
        self.detail = detail or self.message
        self.extra = kwargs
        super().__init__(self.detail)


class DataUnavailableError(SASException):
    """Raised when a required data source (stock, news, RAG) is inaccessible."""
    code = "DATA_UNAVAILABLE"
    message = "Required data source is unavailable"


class InsufficientDataError(SASException):
    """Raised when data exists but is insufficient for a confident decision."""
    code = "INSUFFICIENT_DATA"
    message = "Insufficient data for confident analysis"


class RiskVetoError(SASException):
    """Raised when Risk Agent vetoes a trade. Forces HOLD."""
    code = "RISK_VETO"
    message = "Trade vetoed by Risk Agent"


class ContractViolationError(SASException):
    """Raised when Agent output does not match the expected schema (frontend contract)."""
    code = "CONTRACT_VIOLATION"
    message = "Agent output violates the frontend-backend contract"


class ModelRoutingError(SASException):
    """Raised when LLM routing fails (API key missing, model unavailable, timeout)."""
    code = "MODEL_ROUTING_ERROR"
    message = "LLM model routing failed"


class AuthenticationError(SASException):
    """Raised for auth failures (bad credentials, expired token, insufficient role)."""
    code = "AUTHENTICATION_ERROR"
    message = "Authentication failed"


class ConfigurationError(SASException):
    """Raised when system configuration is invalid (missing API keys, bad URLs)."""
    code = "CONFIGURATION_ERROR"
    message = "System configuration error"
