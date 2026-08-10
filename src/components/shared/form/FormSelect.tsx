import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import FetchDropdownContainer from "../FetchDropdownContainer";

export type SelectOption = {
  label: string;
  value: string;
};

type FormSelectProps = {
  value?: string;
  defaultValue?: string;
  onValueChange: (value: string) => void;
  options?: SelectOption[];
  placeholder?: string;
  className?: string;
  triggerClassName?: string;
  disabled?: boolean;

  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
};

export default function FormSelect({
  value,
  defaultValue,
  onValueChange,
  options,
  placeholder,
  className,
  triggerClassName,
  disabled,
  isLoading,
  isError,
  errorMessage
}: FormSelectProps) {
  return (
    <Select
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      disabled={disabled}
    >
      <SelectTrigger
        className={cn("md:max-w-40 capitalize h-12", triggerClassName)}
      >
        <SelectValue placeholder={placeholder ?? value ?? defaultValue} />
      </SelectTrigger>
      <SelectContent className={className}>
        <FetchDropdownContainer
          isLoading={isLoading ?? false}
          isError={isError ?? false}
          errorMessage={errorMessage ?? "Error al cargar los datos"}
        >
          {options?.map((option) => (
            <SelectItem key={option.value} value={option.value} className="">
              {option.label}
            </SelectItem>
          ))}
        </FetchDropdownContainer>
      </SelectContent>
    </Select>
  );
}
