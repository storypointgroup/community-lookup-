import { User } from "lucide-react";

export function Header() {
  return (
    <header className="bg-primary text-white shadow-lg">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <i className="fas fa-home text-xl"></i>
            <h1 className="text-xl font-semibold">SPG Community Lookup</h1>
          </div>
          <div className="text-sm">
            <span className="opacity-75">Call Center Tool</span>
          </div>
        </div>
      </div>
    </header>
  );
}
