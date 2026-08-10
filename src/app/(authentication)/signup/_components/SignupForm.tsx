"use client";

import axios from "axios";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import Typography from "@/components/ui/typography";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { FormSubmitButton } from "@/components/shared/form/FormSubmitButton";

import { signupFields } from "./fields";
import { signupFormSchema } from "./schema";
import AuthProviders from "@/components/shared/auth/AuthProviders";

type FormData = z.infer<typeof signupFormSchema>;

export default function SignupForm() {
  const queryClient = useQueryClient();

  const form = useForm<FormData>({
    resolver: zodResolver(signupFormSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const { mutate, isPending } = useMutation({
    mutationFn: async (formData: FormData) => {
      const res = await axios.post("/auth/sign-up", formData);
      return res.data;
    },
    onSuccess: (data) => {
      toast.success("¡Cuenta creada exitosamente!", {
        description:
          data?.message ||
          "Por favor, revisa tu correo electrónico para verificar tu cuenta.",
        position: "top-center",
        duration: 6000,
      });

      form.reset();
      queryClient.invalidateQueries({ queryKey: ["user-profile"] });
    },
    onError: (error) => {
      if (axios.isAxiosError(error)) {
        const { errors } = error.response?.data || {};

        for (const key in errors) {
          if (errors[key]) {
            form.setError(key as keyof FormData, {
              message: errors[key],
            });
          }
        }
      } else {
        console.error(error);
      }
    },
  });

  const onSubmit = (formData: FormData) => {
    mutate(formData);
  };

  return (
    <div className="w-full">
      <Typography variant="h2" className="mb-8">
        Crea una cuenta
      </Typography>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {signupFields.map((formField) => (
            <FormField
              key={`form-field-${formField.name}`}
              control={form.control}
              name={formField.name}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{formField.label}</FormLabel>
                  <FormControl>
                    <Input
                      type={formField.inputType}
                      placeholder={formField.placeholder}
                      autoComplete={formField.autoComplete}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          ))}

          {/* <FormField
            control={form.control}
            name="privacy"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center gap-x-2">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>

                  <FormLabel className="!m-0">
                    I agree to the{" "}
                    <Typography
                      variant="a"
                      href="#"
                      className="md:!text-sm font-medium"
                    >
                      privacy policy
                    </Typography>
                  </FormLabel>
                </div>

                <FormMessage />
              </FormItem>
            )}
          /> */}

          <FormSubmitButton isPending={isPending} className="w-full">
            Crea una cuenta
          </FormSubmitButton>
        </form>
      </Form>

      <Separator className="my-12" />
      <AuthProviders authType="Registrarte" />

      <div>
        <Typography variant="a" href="/login" className="md:!text-sm">
          Iniciar sesión
        </Typography>
      </div>
    </div>
  );
}
