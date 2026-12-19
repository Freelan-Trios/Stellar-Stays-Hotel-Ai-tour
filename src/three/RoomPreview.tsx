export default function RoomPreview({ palette }: { palette: [string, string] }) {
  return <div className="h-full w-full" style={{ background: `linear-gradient(135deg,${palette[0]},${palette[1]})` }} />;
}
