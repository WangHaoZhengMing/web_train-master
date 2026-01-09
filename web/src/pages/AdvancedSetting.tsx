import { Toggle } from "../components/ui/Toggle";

const AdvancedSetting = () => {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">高级设置</h2>
      <div className="space-y-4 max-w-md">
        <div className="flex items-center justify-between border-b pb-4">
          <span>自动刷新票余量</span>
          <Toggle checked={true} onChange={() => {}} />
        </div>
        <div className="flex items-center justify-between border-b pb-4">
          <span>开启购票声音提醒</span>
          <Toggle checked={false} onChange={() => {}} />
        </div>
      </div>
    </div>
  );
};
export default AdvancedSetting;

