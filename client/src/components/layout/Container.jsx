const Container = ({ children, className = "", ...props }) => {
  return (
    <div className={`w-full px-page ${className}`} {...props}>
      {children}
    </div>
  );
};

export default Container;