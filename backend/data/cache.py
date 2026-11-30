import time

_cache = {}
DEFAULT_TTL = 300  # 5 minutes


def get_cached(key):
    item = _cache.get(key)

    if item is None:
        return None

    if time.time() - item["created_at"] > item["ttl"]:
        del _cache[key]
        return None

    value = item["value"]

    if hasattr(value, "copy"):
        return value.copy()

    return value


def set_cached(key, value, ttl=DEFAULT_TTL):
    _cache[key] = {
        "value": value.copy()
        if hasattr(value, "copy")
        else value,

        "created_at": time.time(),
        "ttl": ttl,
    }


def clear_cache():
    _cache.clear()
