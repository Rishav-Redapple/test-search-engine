import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function compose<In, Out>(...fns: unknown[]) {
  return (initialParam: In) => {
    if (!initialParam) return undefined as Out
    if (fns.length < 2) {
      throw new Error('two or more functions needed for composition')
    }
    return fns.reduceRight((acc, fn) => {
      if (typeof fn != 'function') {
        throw new Error('only functions are allowed for composition')
      }
      return fn(acc)
    }, initialParam) as Out
  }
}
