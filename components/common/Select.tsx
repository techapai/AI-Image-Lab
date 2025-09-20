
import React from 'react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  children: React.ReactNode;
}

const Select: React.FC<SelectProps> = ({ label, children, ...props }) => {
  return (
    <div>
      <label className="block text-sm font-semibold text-neutral-400 mb-2">{label}</label>
      <select
        {...props}
        className="w-full bg-slate-800 border border-slate-600 text-neutral-200 rounded-lg px-4 py-3 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors duration-200"
      >
        {children}
      </select>
    </div>
  );
};

export default Select;
