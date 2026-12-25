"use client"
import api from "@/app/lib/api";
import Button from "../Ui/Button";
import Input from "../Ui/Input";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import PasswordInput from "../Ui/Passwordinput";

const ROLE_OPTIONS = [
  {
    value: "customer",
    label: "Customer",
    description: "Order food from local kitchens",
    icon: "M5 8h14l-1 12H6L5 8Zm4 2V7a3 3 0 0 1 6 0v3",
  },
  {
    value: "delivery",
    label: "Delivery",
    description: "Deliver orders to neighbors",
    icon: "M3 17a3 3 0 1 0 6 0a3 3 0 1 0-6 0M15 17a3 3 0 1 0 6 0a3 3 0 1 0-6 0M9 17h6l3-9h-4M6 14l2-4h5l2 7",
  },
  {
    value: "owner",
    label: "Owner",
    description: "List your restaurant and menu",
    icon: "M4 10v10h16V10M3 10l2-6h14l2 6H3Zm7 10v-5h4v5",
  },
];

type SingupformProps = {
  onSuccess?: () => void;
};

export default function Singupform({ onSuccess }: SingupformProps){
    const [formdata, setformdata] = useState({
        first_name: "",
        last_name: "",
        username: "",
        password: "",
        email: "",
        role: "customer",
        phone: "",
        Delivery_status: "",
        confirmPassword:"",
    });

    const inputhandler = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setformdata((prev) => ({
            ...prev,
            [name]: value,
        }));
    }
    const route = useRouter()
    const Submithandler = (e:React.FormEvent<HTMLFormElement>) =>{
        e.preventDefault();
        const data = {
            ...formdata,
               Delivery_status:formdata.role === "delivery"?"on rest":"no"
            }
        if (formdata.password === formdata.confirmPassword){
            api.post('/users/user/',data)
            .then((res)=>{
                console.log(res.data)
                if (onSuccess) onSuccess();   // switch the tab when used on the auth page
                else route.push('/login');    // fallback when used on its own
            }).catch((error)=>{
                console.log(error)
            })
        }
    }

    return(
         <form onSubmit={Submithandler} className="space-y-4">
                    <fieldset>
                      <legend className="mb-2 block text-[11px] font-bold text-[#1b2b24] dark:text-neutral-200">
                        Choose how you’ll use Basil &amp; Block
                      </legend>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        {ROLE_OPTIONS.map((option) => {
                          const selected = formdata.role === option.value;
                          return (
                            <label
                              key={option.value}
                              className={`relative flex cursor-pointer items-center gap-3 rounded-2xl border p-3 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#237a57] sm:flex-col sm:items-start ${
                                selected
                                  ? "border-[#237a57] bg-[#237a57]/5 ring-1 ring-[#237a57] dark:border-emerald-400 dark:bg-emerald-400/10 dark:ring-emerald-400"
                                  : "border-neutral-200 hover:border-neutral-400 dark:border-neutral-700 dark:hover:border-neutral-500"
                              }`}
                            >
                              <input
                                type="radio"
                                name="role"
                                value={option.value}
                                checked={selected}
                                onChange={inputhandler}
                                className="sr-only"
                              />

                              {/* check circle, top right */}
                              <span
                                aria-hidden
                                className={`absolute right-3 top-3 grid size-5 place-items-center rounded-full border ${
                                  selected
                                    ? "border-[#237a57] bg-[#237a57] text-white dark:border-emerald-400 dark:bg-emerald-400 dark:text-neutral-950"
                                    : "border-neutral-300 text-transparent dark:border-neutral-600"
                                }`}
                              >
                                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M5 12l5 5L20 7" />
                                </svg>
                              </span>

                              {/* icon box */}
                              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-neutral-100 text-[#237a57] dark:bg-neutral-800 dark:text-emerald-400">
                                <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                  <path d={option.icon} />
                                </svg>
                              </span>

                              <span className="pr-7 sm:pr-0">
                                <span className="block text-[13px] font-bold text-[#1b2b24] dark:text-white">{option.label}</span>
                                <span className="mt-0.5 block text-[11px] leading-snug text-neutral-500 dark:text-neutral-400">{option.description}</span>
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <Input name="first_name" onChange={inputhandler} label="First name"/>
                        <Input name="last_name" onChange={inputhandler} label="Last name"/>
                    </div>

                    <Input label="username" name="username"  onChange={inputhandler}></Input>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Input name="phone" onChange={inputhandler} label="Phone number"/>
                      <Input name = "email" onChange={inputhandler} label="Email"/>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <PasswordInput name="password" onChange={inputhandler} label="Password"/>
                          <PasswordInput name="confirmPassword" onChange={inputhandler} label="confirmed Password"/>
                    </div>

                  <Button type="submit" fullWidth className="mt-2 py-3.5 shadow-[0_10px_24px_-10px_rgba(212,71,47,0.8)] hover:-translate-y-0.5 active:translate-y-0">
                     create account
                  </Button>
                </form>
    )
}