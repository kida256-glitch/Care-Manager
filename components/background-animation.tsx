"use client"

export function BackgroundAnimation() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/30 rounded-full glow-orb" />
      <div
        className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-blue-400/25 rounded-full glow-orb"
        style={{ animationDelay: "2s" }}
      />
      <div
        className="absolute top-1/2 right-1/3 w-64 h-64 bg-indigo-500/20 rounded-full glow-orb"
        style={{ animationDelay: "4s" }}
      />
      <div
        className="absolute bottom-1/3 left-1/3 w-72 h-72 bg-cyan-500/20 rounded-full glow-orb"
        style={{ animationDelay: "6s" }}
      />
    </div>
  )
}
