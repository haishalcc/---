
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  isLoading, 
  className = '', 
  ...props 
}) => {
  const baseStyles = "inline-flex items-center justify-center font-black tracking-widest transition-all duration-300 active:scale-90 disabled:opacity-50 disabled:cursor-not-allowed uppercase";
  
  const variants = {
    primary: "bg-[#4D96FF] text-white hover:bg-[#3d86ef] shadow-lg shadow-[#4D96FF]/30 border-b-4 border-[#1c66df]",
    secondary: "bg-white text-slate-700 border-2 border-slate-100 hover:border-[#FFD93D] hover:text-[#FFD93D] shadow-sm",
    danger: "bg-[#FF6B6B] text-white hover:bg-[#ee5a5a] border-b-4 border-[#dc4a4a] shadow-lg shadow-[#FF6B6B]/30",
    ghost: "bg-transparent text-slate-500 hover:text-[#4D96FF] hover:bg-slate-50"
  };

  const sizes = {
    sm: "px-4 py-2 rounded-xl text-[10px]",
    md: "px-6 py-3 rounded-2xl text-xs",
    lg: "px-8 py-4 rounded-[1.5rem] text-sm"
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={isLoading}
      {...props}
    >
      {isLoading ? (
        <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      ) : null}
      {children}
    </button>
  );
};

export default Button;
