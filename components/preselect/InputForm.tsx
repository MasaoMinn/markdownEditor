"use client";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"

import { ChevronDownIcon } from "lucide-react"
import { useQuery } from "@tanstack/react-query";
import axios from "axios"
import { useState } from "react";
import TemplateForm from "./TemplateForm";

type PreSelectInput = {
  fileName: string;
  template: { id: number, name: string };
  keywords: string;
}

type TemplateContentItem = {
  id: number;
  title: string;
};

export default function InputForm() {
  const { data: templateList = [], isLoading, isError, error } = useQuery({
    queryKey: ["template-purposes"],
    queryFn: async () => {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/templates/purposes`
      )
      return response.data.data
    },
    staleTime: 5 * 60 * 1000,
  })

  const renderedTemplateList = isError
    ? [(error as Error).message]
    : templateList

  const [preSelect, setPreSelect] = useState<PreSelectInput>({
    fileName: '',
    template: { id: 0, name: 'default' },
    keywords: ''
  })

  const { data: templateContent = [] } = useQuery({
    queryKey: ["template-content", preSelect.template.id],
    queryFn: async () => {
      const response = await axios.get("/api/templates", {
        params: { template_id: preSelect.template.id },
      })
      return response.data.data.content as TemplateContentItem[]
    },
    staleTime: 5 * 60 * 1000,
  })

  return (
    <div className="h-screen w-screen overflow-hidden scrollbar-hide flex items-center justify-center">
      <div className="grid w-full max-w-sm gap-4">
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-foreground">File Name</p>
          <InputGroup>
            <InputGroupInput placeholder="Enter file name" value={preSelect.fileName} onChange={(e) => { setPreSelect({ ...preSelect, fileName: e.target.value }) }} />
          </InputGroup>
        </div>
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-foreground">Keywords</p>
          <InputGroup>
            <InputGroupInput placeholder="Enter key words" value={preSelect.keywords} onChange={(e) => { setPreSelect({ ...preSelect, keywords: e.target.value }) }} />
          </InputGroup>
        </div>
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-foreground">Template</p>
          <InputGroup className="w-full" title="Select Template">
            <DropdownMenu>
              <InputGroupInput value={preSelect.template.name} readOnly />
              <InputGroupAddon align="inline-end">
                <DropdownMenuTrigger asChild>
                  <InputGroupButton variant="ghost" className="pr-1.5!">
                    <ChevronDownIcon className="size-3" />
                  </InputGroupButton>
                </DropdownMenuTrigger></InputGroupAddon>
              <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuGroup>
                  {
                    isLoading
                      ? <DropdownMenuItem disabled>Loading templates...</DropdownMenuItem>
                      : renderedTemplateList.map((item: { id: number, name: string }, index: number) => {
                        return (<DropdownMenuItem key={index} onSelect={() => setPreSelect({ ...preSelect, template: item })}>
                          {item.name}
                        </DropdownMenuItem>)
                      })
                  }
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </InputGroup>
        </div>
        <TemplateForm content={templateContent} />
      </div>
    </div>
  )
}
