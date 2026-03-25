'use client'

import { useEffect, useState } from 'react'

interface TimeAgoProps {
  timestamp: number
}

function formatTimeWithoutLocale(timestamp: number): string {
  const date = new Date(timestamp)
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')
  return `${hours}:${minutes}:${seconds}`
}

export function TimeAgo({ timestamp }: TimeAgoProps) {
  const [formattedTime, setFormattedTime] = useState<string>('')

  useEffect(() => {
    setFormattedTime(formatTimeWithoutLocale(timestamp))
  }, [timestamp])

  return <span>{formattedTime}</span>
}