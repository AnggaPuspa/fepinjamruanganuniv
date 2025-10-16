const SkeletonTable = () => (
  <div className="bg-white rounded-2xl shadow-sm border border-gray-200/80 p-4">
    <div className="animate-pulse">
      <div className="h-8 bg-gray-200 rounded-md w-1/3 mb-6"></div>
      {[...Array(5)].map((_, i) => (
        <div key={i} className="flex space-x-4 py-4 border-b border-gray-200">
          <div className="flex-1 h-5 bg-gray-200 rounded"></div>
          <div className="flex-1 h-5 bg-gray-200 rounded"></div>
          <div className="flex-1 h-5 bg-gray-200 rounded"></div>
          <div className="flex-1 h-5 bg-gray-200 rounded"></div>
        </div>
      ))}
    </div>
  </div>
);

export default SkeletonTable;