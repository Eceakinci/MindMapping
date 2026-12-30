// ----------------------------------------------------------------------------------------
//   author          : Kutay Coskuner
//   ai-contributors : Claude Opus 5.6 (claude-opus-5-6)
//   last update     : 2026-12-30
//   disclaimer      : Provided as is, without warranty of any kind; use at your own risk.
//                     Check outputs before relying on them.
// ----------------------------------------------------------------------------------------
// DevTools.tsx -- shows the app in a phone- or tablet-sized frame while developing.
//
// Rendered by app/page.tsx in development only. The layouts react to the frame's size
// (container queries in globals.css), so the preview uses the real mobile and tablet layouts.

"use client";
import { Monitor, Smartphone, Tablet, type LucideIcon } from "lucide-react";
import type { ComponentType } from "react";
import IconScreenLandscape from "../icons/icon-screen-landscape";
import IconScreenPortrait from "../icons/icon-screen-portrait";

export type Device = "mobile" | "tablet" | "desktop";
export type Orientation = "portrait" | "landscape";

type Props = {
    device: Device;
    orientation: Orientation;
    setDevice: (device: Device) => void;
    setOrientation: (orientation: Orientation) => void;
};

const DEVICES: { id: Device; label: string; icon: LucideIcon }[] = [
    { id: "mobile", label: "Mobile", icon: Smartphone },
    { id: "tablet", label: "Tablet", icon: Tablet },
    { id: "desktop", label: "Full window", icon: Monitor },
];

const ORIENTATIONS: { id: Orientation; label: string; icon: ComponentType }[] = [
    { id: "portrait", label: "Portrait", icon: IconScreenPortrait },
    { id: "landscape", label: "Landscape", icon: IconScreenLandscape },
];

/** Portrait width and height in pixels; desktop fills the window. */
const FRAME_SIZES: Record<Exclude<Device, "desktop">, [number, number]> = {
    mobile: [390, 844],
    tablet: [820, 1180],
};

/** The size of the preview frame, or undefined for the full window. */
export function frameStyle(device: Device, orientation: Orientation) {
    if (device === "desktop") return undefined;
    const [short, long] = FRAME_SIZES[device];
    return orientation === "portrait" ? { width: short, height: long } : { width: long, height: short };
}

export default function DevTools({ device, orientation, setDevice, setOrientation }: Props) {
    return (
        <div className="dev-tools panel" role="group" aria-label="Dev tools">
            {DEVICES.map(({ id, label, icon: Icon }) => (
                <button key={id} type="button" className="bar" aria-label={label} aria-pressed={device === id} onClick={() => setDevice(id)}>
                    <Icon size={16} strokeWidth={1.5} />
                </button>
            ))}
            {ORIENTATIONS.map(({ id, label, icon: Icon }) => (
                <button key={id} type="button" className="bar" aria-label={label} aria-pressed={orientation === id} disabled={device === "desktop"} onClick={() => setOrientation(id)}>
                    <Icon />
                </button>
            ))}
        </div>
    );
}
