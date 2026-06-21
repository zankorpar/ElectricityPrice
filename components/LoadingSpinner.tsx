interface Props {
  message: string;
}

export default function LoadingSpinner({ message }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-5">
      <div className="w-14 h-14 rounded-full border-4 border-emerald-200 border-t-emerald-600 animate-spin" />
      <p className="text-gray-600 text-lg font-medium">{message}</p>
    </div>
  );
}
