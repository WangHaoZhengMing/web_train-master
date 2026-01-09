const Star = () => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold tracking-tight">收藏路线</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* 模拟一个卡片 */}
        <div className="border rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
          <div className="font-semibold text-lg">北京 → 上海</div>
          <div className="text-slate-500 text-sm mt-1">G101 • 每日发车</div>
        </div>
      </div>
    </div>
  );
};
export default Star;

