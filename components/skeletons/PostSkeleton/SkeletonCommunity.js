export default function CommunitySkeleton() {
  return (
    <div className="relative rounded-2xl overflow-hidden flex-shrink-0 w-[100px] h-[150px] animate-pulse">
      <div className="w-full h-full bg-gray-300" />
      <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40" />
      <div className="absolute bottom-2 left-0 right-0 p-2 z-10 space-y-2">
        <div className="h-4 bg-gray-400 rounded w-3/4 mx-auto" />
        <div className="h-3 bg-gray-400 rounded w-1/2 mx-auto" />
      </div>
    </div>
  );
}
