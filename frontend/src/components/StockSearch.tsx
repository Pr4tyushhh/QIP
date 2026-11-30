"use client";
import { API_URL } from "@/lib/api";
import { useEffect, useState } from "react";

type Stock = {
  symbol: string;
  name: string;
  sector: string;
};

type Props = {
  selectedTicker: string;
  onSelect: (stock: Stock) => void;
};

export default function StockSearch({
  selectedTicker,
  onSelect,
}: Props) {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/api/stocks`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load stock universe");
        }

        return response.json();
      })
      .then((data) => {
        setStocks(data.stocks);
      })
      .catch((error) => {
        console.error("Stock universe error:", error);
      });
  }, []);

  const filteredStocks = stocks.filter((stock) => {
    const search = query.toLowerCase();

    return (
      stock.name.toLowerCase().includes(search) ||
      stock.symbol.toLowerCase().includes(search) ||
      stock.sector.toLowerCase().includes(search)
    );
  });

  return (
    <div className="stock-search">
      <div className="search-shell">
        <span className="search-icon">⌕</span>

        <input
          type="text"
          value={query}
          placeholder="Search stocks, symbols, sectors..."
          onFocus={() => setFocused(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setFocused(true);
          }}
        />

        <span className="search-shortcut">
          {selectedTicker}
        </span>
      </div>

      {focused && query && (
        <div className="search-results">
          {filteredStocks.length > 0 ? (
            filteredStocks.map((stock) => (
              <button
                key={stock.symbol}
                className="search-result"
                onClick={() => {
                  onSelect(stock);
                  setQuery("");
                  setFocused(false);
                }}
              >
                <div>
                  <strong>{stock.name}</strong>
                  <span>{stock.sector}</span>
                </div>

                <code>
                  {stock.symbol.replace(".NS", "")}
                </code>
              </button>
            ))
          ) : (
            <div className="search-empty">
              No stocks found
            </div>
          )}
        </div>
      )}
    </div>
  );
}