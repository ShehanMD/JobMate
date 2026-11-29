import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Landmark,
  Briefcase,
  Sprout,
  Shirt,
  Building2,
  Palette,
  Plane,
  ShoppingBag,
  Shield,
  Layers,
  GraduationCap,
  Zap,
  Wrench,
  Utensils,
  Building,
  HeartPulse,
  Users,
  Ship,
  Factory,
  Laptop,
  Headphones,
  Scale,
  Truck,
  Megaphone,
  Tv,
  MoreHorizontal,
  FlaskConical,
  HandHeart,
  Dumbbell,
  Radio,
} from "lucide-react";
import "./Categories.css";

const JOB_CATEGORIES = [
  { name: "Accounting, Finance & Insurance", icon: Landmark },
  { name: "Administrative & Office", icon: Briefcase },
  { name: "Agriculture, Fisheries & Environment", icon: Sprout },
  { name: "Apparel, Fashion & Design", icon: Shirt },
  { name: "Architecture, Construction & Real Estate", icon: Building2 },
  { name: "Arts & Recreation", icon: Palette },
  { name: "Aviation & Marine", icon: Plane },
  { name: "Consumer Services & Retail Trade", icon: ShoppingBag },
  { name: "Defense & Security", icon: Shield },
  { name: "Diversified", icon: Layers },
  { name: "Education & Training", icon: GraduationCap },
  { name: "Energy & Utilities", icon: Zap },
  { name: "Engineering", icon: Factory },
  { name: "Facilities Maintenance & Support Services", icon: Wrench },
  { name: "Food, Hospitality & Tourism", icon: Utensils },
  { name: "Government & Public Administration", icon: Building },
  { name: "Healthcare & Personal Care", icon: HeartPulse },
  { name: "Human Resources", icon: Users },
  { name: "Imports and Exports", icon: Ship },
  { name: "Industrial, Manufacturing & Production", icon: Factory },
  { name: "Information Technology and Services", icon: Laptop },
  { name: "KPO/BPO", icon: Headphones },
  { name: "Legal", icon: Scale },
  { name: "Logistics and Supply Chain", icon: Truck },
  { name: "Management Consulting", icon: Briefcase },
  { name: "Marketing, Sales & Advertising", icon: Megaphone },
  { name: "Media, Entertainment & Communications", icon: Tv },
  { name: "Other", icon: MoreHorizontal },
  { name: "Scientific (R&D) & Technical Services", icon: FlaskConical },
  { name: "Social service & Non-Profit/NGOs", icon: HandHeart },
  { name: "Sports & Fitness", icon: Dumbbell },
  { name: "Telecommunications", icon: Radio },
];

function Categories() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredCategories = JOB_CATEGORIES.filter((cat) =>
    cat.name.toLowerCase().includes(searchTerm.toLowerCase().trim())
  );

  const handleCategoryClick = (categoryName) => {
    navigate(`/jobs?category=${encodeURIComponent(categoryName)}`);
  };

  return (
    <div className="cat-page">
      <div className="cat-container">
        {/* HEADER & SEARCH */}
        <div className="cat-header">
          <div>
            <h1>All Job Categories</h1>
            <p>Browse open roles across every industry on PattaJobs.</p>
          </div>

          <div className="cat-search-box">
            <Search size={18} className="cat-search-icon" />
            <input
              type="text"
              placeholder="Search categories"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* CATEGORIES GRID */}
        {filteredCategories.length > 0 ? (
          <div className="cat-grid">
            {filteredCategories.map((cat) => {
              const IconComponent = cat.icon;
              return (
                <button
                  type="button"
                  key={cat.name}
                  className="cat-card"
                  onClick={() => handleCategoryClick(cat.name)}
                >
                  <div className="cat-icon-wrap">
                    <IconComponent size={20} />
                  </div>
                  <h3>{cat.name}</h3>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="cat-empty">
            <p>No categories found matching "{searchTerm}".</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Categories;