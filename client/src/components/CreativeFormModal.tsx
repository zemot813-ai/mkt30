// client/src/components/CreativeFormModal.tsx
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/api';
import { insertCreativeSchema, Creative as CreativeType, Campaign as CampaignType } from '@shared/schema';
import { X, Loader2, Upload, Paperclip } from 'lucide-react';
import { Checkbox } from './ui/checkbox';

// Schema para o formulário, permitindo arquivo
const creativeFormSchema = insertCreativeSchema.extend({
  file: z.any().optional(),
});

type CreativeFormData = z.infer<typeof creativeFormSchema>;

interface CreativeFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialData?: CreativeType;
}

const platformOptions = [
  { id: 'facebook', label: 'Facebook' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'google_ads', label: 'Google Ads' },
  { id: 'tiktok', label: 'TikTok' },
  { id: 'linkedin', label: 'LinkedIn' },
];

export default function CreativeFormModal({ isOpen, onClose, onSuccess, initialData }: CreativeFormModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [fileName, setFileName] = useState<string | null>(
    initialData?.fileUrl ? initialData.fileUrl.split('/').pop() || null : null
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<CreativeFormData>({
    resolver: zodResolver(creativeFormSchema),
    defaultValues: {
      name: initialData?.name || '',
      type: initialData?.type || 'image',
      status: initialData?.status || 'pending',
      campaignId: initialData?.campaignId || null,
      platforms: initialData?.platforms || [],
      content: initialData?.content || '',
    },
  });

  const { data: campaigns = [] } = useQuery<CampaignType[]>({
    queryKey: ['campaignsForCreativeForm'],
    queryFn: () => apiRequest('GET', '/api/campaigns').then(res => res.json()),
  });

  const mutation = useMutation<CreativeType, Error, FormData>({
    mutationFn: async (formData) => {
      const method = initialData ? 'PUT' : 'POST';
      const endpoint = initialData ? `/api/creatives/${initialData.id}` : '/api/creatives';
      
      const response = await fetch(endpoint, {
        method,
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Erro no servidor');
      }

      return response.json();
    },
    onSuccess: () => {
      toast({ 
        title: 'Sucesso!', 
        description: `Criativo ${initialData ? 'atualizado' : 'salvo'} com sucesso.` 
      });
      queryClient.invalidateQueries({ queryKey: ['creatives'] });
      onSuccess();
    },
    onError: (error) => {
      console.error('Erro na mutação:', error);
      toast({ 
        title: 'Erro', 
        description: error.message, 
        variant: 'destructive' 
      });
    }
  });

  const onSubmit = (data: CreativeFormData) => {
    const formData = new FormData();
    
    // Adicionar campos básicos
    formData.append('name', data.name);
    formData.append('type', data.type);
    formData.append('status', data.status);
    
    if (data.campaignId) {
      formData.append('campaignId', String(data.campaignId));
    }
    
    if (data.platforms && data.platforms.length > 0) {
      formData.append('platforms', JSON.stringify(data.platforms));
    }
    
    if (data.content) {
      formData.append('content', data.content);
    }

    // Adicionar arquivo se existir
    const fileInput = fileInputRef.current;
    if (fileInput?.files?.[0]) {
      formData.append('file', fileInput.files[0]);
    }
    
    mutation.mutate(formData);
  };
  
  const selectedType = form.watch('type');
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{initialData ? 'Editar Criativo' : 'Novo Criativo'}</DialogTitle>
          <DialogDescription>
            Faça o upload de um novo arquivo ou edite as informações do seu criativo.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField 
              control={form.control} 
              name="name" 
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome do Criativo *</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Banner de Verão - V1" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} 
            />
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField 
                control={form.control} 
                name="type" 
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="image">Imagem</SelectItem>
                        <SelectItem value="video">Vídeo</SelectItem>
                        <SelectItem value="text">Texto</SelectItem>
                        <SelectItem value="carousel">Carrossel</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} 
              />
              
              <FormField 
                control={form.control} 
                name="campaignId" 
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Campanha (Opcional)</FormLabel>
                    <Select 
                      onValueChange={value => field.onChange(value === 'NONE' ? null : Number(value))} 
                      value={field.value === null ? 'NONE' : String(field.value)}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Vincular a uma campanha" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="NONE">Nenhuma</SelectItem>
                        {campaigns.map(c => (
                          <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} 
              />
            </div>

            {selectedType === 'text' ? (
              <FormField 
                control={form.control} 
                name="content" 
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Conteúdo do Texto *</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Escreva o texto do seu criativo aqui..." 
                        {...field} 
                        value={field.value || ''} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} 
              />
            ) : (
              <div>
                <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  {initialData?.fileUrl ? 'Trocar Arquivo (Opcional)' : 'Arquivo *'}
                </label>
                <div className="mt-2">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Paperclip className="mr-2 h-4 w-4" />
                    {fileName ? 'Trocar Arquivo' : 'Escolher Arquivo'}
                  </Button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept="image/*,video/*,.pdf,.txt"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setFileName(file.name);
                        if (!form.getValues('name')) {
                          form.setValue('name', file.name.replace(/\.[^/.]+$/, ""));
                        }
                      }
                    }}
                  />
                  {fileName && (
                    <span className="ml-4 text-sm text-muted-foreground truncate">
                      {fileName}
                    </span>
                  )}
                </div>
              </div>
            )}
            
            <FormField 
              control={form.control} 
              name="platforms" 
              render={() => (
                <FormItem>
                  <FormLabel>Plataformas (Opcional)</FormLabel>
                  <div className="flex flex-wrap gap-x-4 gap-y-2">
                    {platformOptions.map((item) => (
                      <FormField 
                        key={item.id} 
                        control={form.control} 
                        name="platforms" 
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-2 space-y-0">
                            <FormControl>
                              <Checkbox 
                                checked={field.value?.includes(item.id)} 
                                onCheckedChange={(checked) => {
                                  return checked 
                                    ? field.onChange([...(field.value || []), item.id])
                                    : field.onChange((field.value || []).filter((id) => id !== item.id))
                                }} 
                              />
                            </FormControl>
                            <FormLabel className="text-sm font-normal">
                              {item.label}
                            </FormLabel>
                          </FormItem>
                        )} 
                      />
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )} 
            />

            <DialogFooter>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => {
                  form.reset();
                  setFileName(null);
                  onClose();
                }} 
                disabled={mutation.isPending}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="mr-2 h-4 w-4" />
                )}
                {initialData ? 'Salvar Alterações' : 'Salvar Criativo'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
