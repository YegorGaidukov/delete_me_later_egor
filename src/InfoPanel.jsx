import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function InfoPanel({ clickPoint }) {
  return (
    <div className="absolute top-5 left-5 z-10">
      <Card className="w-72 border-0 shadow-lg bg-white/85 backdrop-blur-md">
        <CardHeader className="pb-1 pt-4 px-5">
          <CardTitle className="text-base font-semibold tracking-tight">
            Weimar City Viewer
          </CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            Orbit with drag, zoom with scroll. Click on the ground to see what's visible from that point.
          </p>
          {clickPoint && (
            <div className="mt-3 flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-blue-500 opacity-70" />
              <p className="text-xs text-muted-foreground font-mono">
                {clickPoint.x.toFixed(0)}m, {clickPoint.z.toFixed(0)}m
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
