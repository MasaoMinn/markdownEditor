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
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"

import { ChevronDownIcon } from "lucide-react"
import { useQuery } from "@tanstack/react-query";
import axios from "axios"
import { useState } from "react";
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

  const [template, setTemplate] = useState<string>("default Template")

  return (
    <div className="h-screen w-screen overflow-hidden scrollbar-hide">
      <div className="grid w-full max-w-sm gap-4">
        <InputGroup>
          <InputGroupInput placeholder="Enter file name" />
          {/* <InputGroupAddon align="inline-end">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <InputGroupButton
                  variant="ghost"
                  aria-label="More"
                  size="icon-xs"
                >
                  <MoreHorizontal />
                </InputGroupButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuGroup>
                  <DropdownMenuItem>Settings</DropdownMenuItem>
                  <DropdownMenuItem>Copy path</DropdownMenuItem>
                  <DropdownMenuItem>Open location</DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </InputGroupAddon> */}
        </InputGroup>

        <InputGroup className="w-full" title="Select Template">

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <InputGroupButton variant="ghost" className="pr-1.5! w-full">
                {template}
                <ChevronDownIcon className="size-3" />
              </InputGroupButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="">
              <DropdownMenuGroup>
                {
                  isLoading
                    ? <DropdownMenuItem disabled>Loading templates...</DropdownMenuItem>
                    : renderedTemplateList.map((item: string, index: number) => {
                      return (<DropdownMenuItem key={index} onSelect={() => setTemplate(item)}>
                        {item}
                      </DropdownMenuItem>)
                    })
                }
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </InputGroup>
      </div>
    </div>
  )
}
