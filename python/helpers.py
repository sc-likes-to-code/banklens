# BankLens Shared Utilities & Path Resolution Helpers
import os
from typing import Union

def get_project_root() -> str:
    """Returns the absolute path to the project root directory."""
    # Since this helper resides in /python/ directory, the root is one level up.
    current_dir = os.path.dirname(os.path.abspath(__file__))
    return os.path.dirname(current_dir)

def resolve_path(relative_path: str) -> str:
    """Resolves a relative path (using forward/backward slashes) against the project root.
    
    Args:
        relative_path: Path relative to the project root (e.g. 'database/banklens.db')
        
    Returns:
        Absolute path matching the current OS.
    """
    root = get_project_root()
    # Normalize path separators to fit current OS
    normalized_path = os.path.join(root, *relative_path.replace('\\', '/').split('/'))
    # Ensure parent folders are created if writing files
    parent_dir = os.path.dirname(normalized_path)
    if parent_dir and not os.path.exists(parent_dir):
        os.makedirs(parent_dir, exist_ok=True)
    return normalized_path
