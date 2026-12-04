import * as React from 'react'

import { cn } from '@/lib/utils'

/**
 * 问卷式表单：把一组「标题 + 说明 + 控件」的选项渲染成卡片列表。
 *
 * @example
 * <Questionnaire>
 *   <QuestionnaireItem>
 *     <QuestionnaireItemContent>
 *       <QuestionnaireItemTitle>邮件通知</QuestionnaireItemTitle>
 *       <QuestionnaireItemDescription>接收账号活动相关邮件。</QuestionnaireItemDescription>
 *     </QuestionnaireItemContent>
 *     <Switch defaultChecked />
 *   </QuestionnaireItem>
 * </Questionnaire>
 */
function Questionnaire({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="questionnaire"
      role="group"
      className={cn('flex flex-col gap-4', className)}
      {...props}
    />
  )
}

/** 单个选项卡片：左侧文案，右侧控件 */
function QuestionnaireItem({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="questionnaire-item"
      className={cn(
        'flex items-center justify-between gap-6 rounded-xl border px-5 py-4 transition-colors',
        className,
      )}
      {...props}
    />
  )
}

function QuestionnaireItemContent({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="questionnaire-item-content"
      className={cn('flex min-w-0 flex-col gap-1', className)}
      {...props}
    />
  )
}

function QuestionnaireItemTitle({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="questionnaire-item-title"
      className={cn('text-base font-medium', className)}
      {...props}
    />
  )
}

function QuestionnaireItemDescription({ className, ...props }: React.ComponentProps<'p'>) {
  return (
    <p
      data-slot="questionnaire-item-description"
      className={cn('text-muted-foreground text-sm', className)}
      {...props}
    />
  )
}

/** 无卡片的补充选项（如需要额外勾选的子项） */
function QuestionnaireOption({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="questionnaire-option"
      className={cn('flex items-start gap-3', className)}
      {...props}
    />
  )
}

export {
  Questionnaire,
  QuestionnaireItem,
  QuestionnaireItemContent,
  QuestionnaireItemTitle,
  QuestionnaireItemDescription,
  QuestionnaireOption,
}
