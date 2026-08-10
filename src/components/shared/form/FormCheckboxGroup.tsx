import { Control, FieldValues, Path } from "react-hook-form";

import {
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";

export type FormCheckboxOption = {
  id: string;
  label: string;
};

type FormCheckboxGroupProps<TFormData extends FieldValues> = {
  control: Control<TFormData>;
  name: Path<TFormData>;
  label: string;
  options: FormCheckboxOption[];
  gridCols?: string;
};

function FormCheckboxGroup<TFormData extends FieldValues>({
  control,
  name,
  label,
  options,
  gridCols = "grid-cols-1 sm:grid-cols-3",
}: FormCheckboxGroupProps<TFormData>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => {
        const currentValues: string[] = field.value || [];

        return (
          <FormItem className="flex flex-col md:flex-row md:gap-x-4 md:space-y-0">
            <FormLabel className="md:flex-shrink-0 md:w-1/4 md:mt-2 leading-snug">
              {label}
            </FormLabel>
            <div className="space-y-3 w-full">
              <div className={`grid gap-3 ${gridCols}`}>
                {options.map((option) => {
                  const isChecked = currentValues.includes(option.id);
                  return (
                    <label
                      key={option.id}
                      className="flex items-center gap-2 p-3 border rounded-lg cursor-pointer hover:bg-accent/50 transition-colors"
                    >
                      <Checkbox
                        checked={isChecked}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            field.onChange([...currentValues, option.id]);
                          } else {
                            field.onChange(
                              currentValues.filter((v) => v !== option.id)
                            );
                          }
                        }}
                      />
                      <span className="text-sm font-medium">{option.label}</span>
                    </label>
                  );
                })}
              </div>
              <FormMessage />
            </div>
          </FormItem>
        );
      }}
    />
  );
}

export default FormCheckboxGroup;
