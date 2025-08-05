import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';

export class FfmpegUtils {
    static runCommand = async (cmd: string) => {
        let exited = false;
        console.log(cmd);
        const child = spawn(cmd, {
            shell: '/bin/sh',
        });
        let alldata = '';
        for await (const data of child.stdout || 'lol') {
            console.log(`stdout from the child: ${data}`);
            alldata += data;
        }
        let error = '';
        for await (const chunk of child.stderr || 'lol') {
            console.info('stderr chunk: ' + chunk);
            error += chunk;
        }
        child.on('exit', (code) => {
            if (code != 0) {
                console.warn('command failed===');
                console.warn(cmd);
                console.warn('======');
                console.warn(error);
                console.warn('=======');
                //throw new Error(`command ${cmd} failed: ${error}`);
                //tip: while developing, you can use this to see the full error message
                //throw new Error(`command ${cmd} failed: ${error}`);
            } else {
                console.log('completed cmd: ' + cmd);
            }
            exited = true;
        });
        while (!exited) {
            await new Promise((resolve) => setTimeout(resolve, 250));
        }
        return alldata;
    };
}
