const Grid = ({ children, className = "", ...props }) => {
  return (
    <div
      className={`grid grid-cols-4 gap-grid md:grid-cols-8 lg:grid-cols-12 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Grid;