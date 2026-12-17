import type { LucideIcon } from 'lucide-react';
import {
  Cable,
  Check,
  Cpu,
  Gauge,
  HardDrive,
  Headphones,
  MemoryStick,
  Mic,
  Monitor,
  MonitorCog,
  ShieldCheck,
} from 'lucide-react';
import type { Category, ProductSpec } from '../types/database';

/**
 * Returns true when the category represents a Laptop or Desktop/Mini PC
 * that requires core compute specifications (CPU, RAM, Storage, Display/GPU).
 */
export function isPcOrLaptopCategory(
  category?: Pick<Category, 'name' | 'slug'> | null
): boolean {
  if (!category) return false;
  const combined = `${category.name} ${category.slug}`.toLowerCase();
  return /(^|[^a-z0-9])(laptops?|desktops?|pcs?)([^a-z0-9]|$)/i.test(combined);
}

/**
 * Maps a product specification's label/value to a matching Lucide icon.
 * Never falls back to Cpu for non-CPU accessory attributes.
 */
export function getSpecIcon(spec: ProductSpec): LucideIcon {
  const label = spec.label.toLowerCase();
  const value = spec.value.toLowerCase();
  const combined = `${label} ${value}`;

  // 1. Microphone / Mic
  if (/\b(mic|microphone)\b/.test(combined)) {
    return Mic;
  }

  // 2. Audio / Sound / Surround / Driver / Acoustics
  if (/\b(audio|sound|surround|7\.1|driver|drivers|acoustics|speaker|speakers)\b/.test(combined)) {
    return Headphones;
  }

  // 3. Explicit label matches for core PC specs
  if (/\b(processor|cpu)\b/.test(label)) {
    return Cpu;
  }
  if (/\b(storage|ssd|hdd|nvme|emmc)\b/.test(label) && !/\b(ram|memory)\b/.test(label)) {
    return HardDrive;
  }
  if (/\b(ram|memory)\b/.test(label) && !/\b(foam|cushion|cushions)\b/.test(combined)) {
    return MemoryStick;
  }
  if (/\b(display|screen|resolution|output|panel|refresh)\b/.test(label)) {
    return Monitor;
  }
  if (/\b(gpu|graphics|vram)\b/.test(label)) {
    return MonitorCog;
  }

  // 4. Display / Resolution keywords in value
  if (/\b(4k|fhd|1080p|1440p|uhd|ips|oled|hz)\b/.test(value)) {
    return Monitor;
  }

  // 5. Graphics / GPU keywords anywhere
  if (/\b(gpu|graphics|vram|rtx|gtx|radeon|geforce|iris)\b/.test(combined)) {
    return MonitorCog;
  }

  // 6. Speed / Bandwidth / Throughput
  if (/\b(speed|bandwidth|gigabit|gbps|mbps|ipm)\b/.test(combined)) {
    return Gauge;
  }

  // 7. Cable / Connectivity / Interface / Ports
  if (
    /\b(cable|length|braided|connector|connectors|interface|connection|usb|hdmi|rj45|lan|port|ports)\b/.test(
      combined
    )
  ) {
    return Cable;
  }

  // 8. Material / Build / Comfort / Durability
  if (
    /\b(material|build|foam|cushion|cushions|copper|conductor|durability|jacket|comfort|chassis|unibody)\b/.test(
      combined
    )
  ) {
    return ShieldCheck;
  }

  // 9. General fallback for CPU/Storage/RAM keywords in value
  if (/\b(processor|cpu|core i\d|ryzen|celeron|pentium)\b/.test(combined)) {
    return Cpu;
  }
  if (/\b(ssd|hdd|nvme|storage)\b/.test(combined)) {
    return HardDrive;
  }
  if (/\b(ram|ddr4|ddr5)\b/.test(combined) && !/\b(foam|cushion)\b/.test(combined)) {
    return MemoryStick;
  }

  return Check;
}

export interface PcCoreSpecs {
  processor: string;
  ram: string;
  storage: string;
  displayGpu: string;
  extras: ProductSpec[];
}

/**
 * Extracts structured core PC specs (Processor, RAM, Storage, Display / GPU)
 * and remaining optional specs from an existing ProductSpec array.
 */
export function extractPcCoreSpecs(specs: ProductSpec[]): PcCoreSpecs {
  let processor = '';
  let ram = '';
  let storage = '';
  let displayGpu = '';
  const extras: ProductSpec[] = [];

  for (const spec of specs) {
    const label = spec.label.trim().toLowerCase();
    const value = spec.value.trim();
    if (!value && !label) continue;

    if (!processor && /\b(processor|cpu)\b/.test(label)) {
      processor = value;
      continue;
    }

    if (!ram && !storage && /memory\s*&\s*storage|ram\s*[&/+]\s*storage/.test(label)) {
      const parts = value
        .split(/[•|/]/)
        .map((p) => p.trim())
        .filter(Boolean);
      if (parts.length >= 2) {
        ram = parts[0];
        storage = parts.slice(1).join(' • ');
      } else {
        ram = value;
      }
      continue;
    }

    if (!ram && /\b(ram|memory)\b/.test(label)) {
      ram = value;
      continue;
    }

    if (!storage && /\b(storage|ssd|hdd|nvme)\b/.test(label)) {
      storage = value;
      continue;
    }

    if (!displayGpu && /\b(display|screen|gpu|graphics)\b/.test(label)) {
      displayGpu = value;
      continue;
    }

    extras.push({ label: spec.label.trim(), value });
  }

  return { processor, ram, storage, displayGpu, extras };
}

/**
 * Combines core PC specs with any optional extra specs into a clean ProductSpec[].
 */
export function buildPcSpecs(
  core: { processor: string; ram: string; storage: string; displayGpu: string },
  extras: ProductSpec[]
): ProductSpec[] {
  const result: ProductSpec[] = [];
  if (core.processor.trim()) result.push({ label: 'Processor', value: core.processor.trim() });
  if (core.ram.trim()) result.push({ label: 'RAM', value: core.ram.trim() });
  if (core.storage.trim()) result.push({ label: 'Storage', value: core.storage.trim() });
  if (core.displayGpu.trim()) result.push({ label: 'Display / GPU', value: core.displayGpu.trim() });

  for (const extra of extras) {
    const label = extra.label.trim();
    const value = extra.value.trim();
    if (label && value) {
      result.push({ label, value });
    }
  }
  return result;
}
