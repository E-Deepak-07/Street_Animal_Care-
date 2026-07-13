
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

const ActionButton = () => {
  const { isAuthenticated } = useAuth();
  
  const handleClick = () => {
    if (!isAuthenticated) {
      toast("Please sign in", {
        description: "You need to be signed in to report an animal case",
        action: {
          label: "Sign In",
          onClick: () => window.location.href = "/auth"
        }
      });
    }
  };
  
  return (
    <Link 
      to={isAuthenticated ? "/report" : "/auth"} 
      onClick={handleClick}
      className="fixed bottom-20 right-4 w-14 h-14 rounded-full bg-blue-600 text-white shadow-lg flex items-center justify-center z-30 transition-all duration-300 hover:scale-110"
      aria-label="Report animal"
    >
      <Plus className="w-7 h-7" />
    </Link>
  );
};

export default ActionButton;
