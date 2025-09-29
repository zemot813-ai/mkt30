// client/src/components/upload-modal.tsx
import { useState, useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Campaign as CampaignType } from '@shared/schema';
import { X, Loader2, Upload, Paperclip } from 'lucide-react';
import { apiRequest } from '@/lib/api';

const uploadLocalSchema = z.object({
  name: z.string().min(3, "O nome do criativo é obrigatório."),
  campaignId: z.string().nullable(),
  file: z.instanceof(File, { message: "Por favor, selecione um arquivo." }).refine(file => file.size < 25 * 1024 * 1024, "O arquivo não pode ser maior que 25MB."),
});

type UploadLocalFormData = z.infer<typeof uploadLocalSchema>;

interface UploadModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function UploadModal({ onClose, onSuccess }: UploadModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<UploadLocalFormData>({
    resolver: zodResolver(uploadLocalSchema),
    defaultValues: {
      name: '',
      campaignId: null,
    }
  });

  const { data: campaigns = [] } = useQuery<CampaignType[]>({
    queryKey: ['campaignsForSelect'],
    queryFn: async () => apiRequest('GET', '/api/campaigns').then(res => res.json()),
  });

  const mutation = useMutation<any, Error, FormData>({
    mutationFn: (formData) => {
      return apiRequest('POST', '/api/creatives/upload', formData, true);
    },
    onSuccess: () => {
      toast({ title: 'Sucesso!', description: 'O criativo foi salvo localmente.' });
      queryClient.invalidateQueries({ queryKey: ['creatives'] });
      onSuccess();
    },
    onError: (error) => {
      toast({ title: 'Erro no Upload', description: error.message, variant: 'destructive' });
    }
  });

  const onSubmit = (data: UploadLocalFormData) => {
    const formData = new FormData();
    formData.append('file', data.file);
    formData.append('name', data.name);
    if (data.campaignId) {
      formData.append('campaignId', data.campaignId);
    }
    mutation.mutate(formData);
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Novo Criativo</DialogTitle>
          <DialogDescription>
            Selecione um ficheiro para fazer upload e salvar localmente.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField control={form.control} name="file" render={({ field }) => (
                <FormItem>
                  <FormLabel>Ficheiro Local</FormLabel>
                  <FormControl>
                    <div>
                      <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
                        <Paperclip className="mr-2 h-4 w-4" />
                        Escolher Ficheiro
                      </Button>
                      <input
                        type="file"
                        ref={fileInputRef}
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0] || null;
                          if(file) {
                            field.onChange(file);
                            setFileName(file.name);
                            if(!form.getValues('name')) {
                                form.setValue('name', file.name.replace(/\.[^/.]+$/, ""));
                            }
                          }
                        }}
                      />
                       {fileName && <span className="ml-4 text-sm text-muted-foreground">{fileName}</span>}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField control={form.control} name="name" render={({ field }) => ( <FormItem> <FormLabel>Nome do Criativo</FormLabel> <FormControl><Input placeholder="Nome do criativo no sistema..." {...field} /></FormControl> <FormMessage /> </FormItem> )} />
            <FormField control={form.control} name="campaignId" render={({ field }) => (
              <FormItem>
                <FormLabel>Associar à Campanha (Opcional)</FormLabel>
                <Select onValueChange={(value) => field.onChange(value === 'NONE' ? null : value)} defaultValue={field.value || 'NONE'}>
                  <FormControl><SelectTrigger><SelectValue placeholder="Nenhuma campanha" /></SelectTrigger></FormControl>
                  <SelectContent>
                    <SelectItem value="NONE">Nenhuma</SelectItem>
                    {campaigns.map((c) => (<SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose} disabled={mutation.isPending}>Cancelar</Button>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
                Fazer Upload
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
