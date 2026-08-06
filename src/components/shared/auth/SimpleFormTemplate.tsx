import { cn } from '@/lib/utils'
import React, { PropsWithChildren } from 'react'

interface Props extends PropsWithChildren {
    className?: string
}

export default function SimpleFormTemplate({ className, children }: Props) {
    return (
        <div className={cn('sm:p-10 bg-popover w-screen h-screen flex items-center justify-center', className)}>
            <div className='p-6 flex items-center sm:rounded-2xl sm:shadow-lg w-full max-w-lg'
            >
                {children}
            </div>
        </div>
    )
}
